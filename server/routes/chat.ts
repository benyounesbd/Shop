interface UserData {
  username: string;
  connectedAt: Date;
}

const userDataMap = new Map<any, UserData>();
const peers = new Set<any>();

export default defineWebSocketHandler({
  open(peer) {
    console.log("[ws] New connection - Total peers:", peers.size + 1);

    // Crear datos de usuario
    const userData: UserData = {
      username: "Guest",
      connectedAt: new Date(),
    };

    // Almacenar en el Map
    userDataMap.set(peer, userData);
    peers.add(peer);

    console.log("[ws] Peer username:", userData.username);

    peer.send(
      JSON.stringify({
        type: "welcome",
        message: "Welcome to the chat! You are connected.",
        timestamp: new Date().toISOString(),
      })
    );
  },

  message(peer, message) {
    const userData = userDataMap.get(peer);
    if (!userData) {
      console.error("[ws] User data not found for peer");
      return;
    }

    console.log("[ws] Received message from peer:", userData.username);

    try {
      const text = message.text();

      if (text === "ping") {
        peer.send("pong");
      } else {
        let messageData;
        try {
          messageData = JSON.parse(text);
        } catch (e) {
          messageData = {
            username: userData.username,
            message: text,
          };
        }

        // Actualizar username de forma type-safe
        if (
          messageData.username &&
          messageData.username !== userData.username
        ) {
          console.log(
            `[ws] Updating username from ${userData.username} to ${messageData.username}`
          );
          userData.username = messageData.username;
        }

        const broadcastMessage = {
          username: userData.username,
          message: messageData.message || messageData,
          timestamp: new Date().toISOString(),
          type: "chat",
        };

        let broadcastCount = 0;
        peers.forEach((client) => {
          // EXCLUDE the sender from receiving their own message
          if (client !== peer && client.websocket.readyState === 1) {
            client.websocket.send(JSON.stringify(broadcastMessage));
            broadcastCount++;
            console.log("[ws] Sent message to client");
          }
        });

        console.log(`[ws] Broadcasted to ${broadcastCount} clients`);
      }
    } catch (error) {
      console.error("[ws] Error:", error);
    }
  },

  close(peer, event) {
    const userData = userDataMap.get(peer);
    console.log(
      "[ws] Connection closed for user:",
      userData?.username || "unknown"
    );

    userDataMap.delete(peer);
    peers.delete(peer);
    console.log("[ws] Remaining peers:", peers.size);
  },

  error(peer, error) {
    const userData = userDataMap.get(peer);
    console.log("[ws] Error for user:", userData?.username || "unknown", error);
  },
});
