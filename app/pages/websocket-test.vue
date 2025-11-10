<template>
  <div class="p-8">
    <h1 class="text-2xl font-bold mb-4">WebSocket Debug Test</h1>

    <!-- Debug Panel -->
    <div class="p-4 bg-red-100 border border-red-400 rounded mb-4">
      <h2 class="font-semibold text-red-800">Debug Panel:</h2>
      <p>
        <strong>Connection:</strong>
        {{ isConnected ? "✅ Connected" : "❌ Disconnected" }}
      </p>
      <p><strong>WebSocket State:</strong> {{ getWebSocketState() }}</p>
      <p><strong>Messages Received:</strong> {{ messages.length }}</p>
      <p><strong>Last Message:</strong> {{ lastMessage }}</p>
      <p><strong>Your Username:</strong> {{ currentUsername }}</p>
    </div>

    <!-- Connection Status -->
    <div class="p-4 border rounded mb-4">
      <div class="p-4 mb-4">
        <label for="username" class="font-semibold">Enter your Username:</label>
        <input
          v-model="usernameInput"
          type="text"
          placeholder="Your username"
          class="p-2 border rounded w-full"
          @keyup.enter="updateUsername"
        />
        <button
          @click="updateUsername"
          class="bg-blue-500 text-white px-4 py-2 rounded mt-2"
        >
          Update Username
        </button>
      </div>
      <h2 class="font-semibold mb-2">Connection Controls:</h2>
      <div class="flex gap-2">
        <button
          @click="connect"
          :disabled="isConnected"
          class="bg-blue-500 text-white px-4 py-2 rounded disabled:bg-gray-400"
        >
          Connect
        </button>
        <button
          @click="disconnect"
          :disabled="!isConnected"
          class="bg-red-500 text-white px-4 py-2 rounded disabled:bg-gray-400"
        >
          Disconnect
        </button>
        <button
          @click="clearMessages"
          class="bg-gray-500 text-white px-4 py-2 rounded"
        >
          Clear Messages
        </button>
      </div>
    </div>

    <!-- Send Messages -->
    <div class="p-4 border rounded mb-4">
      <h2 class="font-semibold mb-2">Send Messages:</h2>
      <div class="flex gap-2 mb-2">
        <input
          v-model="message"
          @keyup.enter="sendMessage"
          placeholder="Type a message to broadcast..."
          class="flex-1 p-2 border rounded"
        />
        <button
          @click="sendMessage"
          class="bg-green-500 text-white px-4 py-2 rounded"
        >
          Send
        </button>
      </div>
      <button
        @click="sendPing"
        class="bg-blue-500 text-white px-4 py-2 rounded mr-2"
      >
        Send "ping"
      </button>
      <button
        @click="sendTestBroadcast"
        class="bg-purple-500 text-white px-4 py-2 rounded"
      >
        Send Test Broadcast
      </button>
    </div>

    <!-- Messages Log -->
    <div class="p-4 border rounded">
      <h2 class="font-semibold mb-2">Messages Log:</h2>
      <div class="h-64 overflow-y-auto border p-2 bg-gray-50">
        <div
          v-for="(msg, index) in messages"
          :key="index"
          class="mb-2 p-2 bg-white border rounded"
          :class="{
            'border-blue-200 bg-blue-50': msg.type === 'you',
            'border-green-200 bg-green-50': msg.type === 'server',
            'border-red-200 bg-red-50': msg.type === 'error',
            'border-gray-200 bg-gray-50': msg.type === 'system',
            'border-yellow-200 bg-yellow-50': msg.type === 'welcome',
          }"
        >
          <strong>{{ msg.username }}:</strong> {{ msg.content }}
          <small class="text-gray-500 ml-2">{{ msg.timestamp }}</small>
        </div>

        <div v-if="messages.length === 0" class="text-gray-500 text-center p-4">
          No messages yet. Send a message to test!
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const ws = ref<WebSocket | null>(null);
const isConnected = ref(false);
const message = ref("");
const usernameInput = ref("");
const currentUsername = ref("Guest");

const messages = ref<
  Array<{ type: string; content: string; timestamp: string; username: string }>
>([]);
const lastMessage = ref("None");

const connect = () => {
  // Close existing connection if any
  if (ws.value) {
    ws.value.close();
  }

  // Create new WebSocket connection
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const wsUrl = `${protocol}//${window.location.host}/chat`;

  console.log("🔄 Connecting to WebSocket:", wsUrl);

  ws.value = new WebSocket(wsUrl);

  ws.value.onopen = () => {
    isConnected.value = true;
    console.log("✅ WebSocket connected successfully");
    addMessage("system", "WebSocket connection opened!", "System");

    // Send initial username if set
    if (usernameInput.value.trim()) {
      updateUsername();
    }
  };

  ws.value.onmessage = (event) => {
    console.log("📨 Received message:", event.data);
    try {
      const data = JSON.parse(event.data);

      // Handle different message types
      if (data.type === "welcome") {
        addMessage("welcome", data.message, "Server");
      } else {
        lastMessage.value = data.message;
        addMessage("server", data.message, data.username);
      }
    } catch (e) {
      // Handle non-JSON messages (like "pong")
      lastMessage.value = event.data;
      addMessage("server", event.data, "System");
    }
  };

  ws.value.onclose = () => {
    isConnected.value = false;
    console.log("❌ WebSocket connection closed");
    addMessage("system", "WebSocket connection closed", "System");
  };

  ws.value.onerror = (error) => {
    console.error("💥 WebSocket error:", error);
    addMessage("error", `WebSocket error: ${error}`, "System");
  };
};

const disconnect = () => {
  if (ws.value) {
    console.log("🛑 Manually closing WebSocket");
    ws.value.close();
  }
};

const updateUsername = () => {
  if (usernameInput.value.trim()) {
    currentUsername.value = usernameInput.value;
    addMessage(
      "system",
      `Username updated to: ${currentUsername.value}`,
      "System"
    );

    // Send a test message to update username on server
    if (ws.value && isConnected.value) {
      const updateMessage = {
        username: currentUsername.value,
        message: `${currentUsername.value} joined the chat`,
      };
      ws.value.send(JSON.stringify(updateMessage));
    }
  }
};

const sendMessage = () => {
  if (ws.value && isConnected.value && message.value.trim()) {
    console.log("📤 Sending message:", message.value);
    const messageData = {
      username: currentUsername.value,
      message: message.value,
    };
    ws.value.send(JSON.stringify(messageData));
    addMessage("you", message.value, currentUsername.value);
    message.value = "";
  } else {
    console.log("⚠️ Cannot send message - check connection");
  }
};

const sendPing = () => {
  if (ws.value && isConnected.value) {
    console.log("📤 Sending ping");
    ws.value.send("ping");
    addMessage("you", "ping", currentUsername.value);
  }
};

const sendTestBroadcast = () => {
  if (ws.value && isConnected.value) {
    const testMessage = `Test broadcast at ${new Date().toLocaleTimeString()}`;
    console.log("📤 Sending test broadcast:", testMessage);
    const messageData = {
      username: currentUsername.value,
      message: testMessage,
    };
    ws.value.send(JSON.stringify(messageData));
    addMessage("you", testMessage, currentUsername.value);
  }
};

const clearMessages = () => {
  messages.value = [];
  lastMessage.value = "None";
};

const addMessage = (
  type: string,
  content: string,
  username: string = "Unknown"
) => {
  messages.value.push({
    type,
    content,
    username,
    timestamp: new Date().toLocaleTimeString(),
  });
};

const getWebSocketState = () => {
  if (!ws.value) return "No WebSocket";
  const states = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"];
  return `${ws.value.readyState} - ${states[ws.value.readyState]}`;
};

// Auto-connect when page loads
onMounted(() => {
  console.log("🚀 Page mounted, connecting to WebSocket...");
  connect();
});

// Cleanup on unmount
onUnmounted(() => {
  disconnect();
});
</script>
