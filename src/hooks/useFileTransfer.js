import { useState } from "react";
import { getSocket } from "../utils/socket";
import { useStore } from "../utils/store";

export function useFileTransfer(myPeerId, remotePeerId) {
  const [transfers, setTransfers] = useState({});

  const sendFile = async (file) => {
    const socket = getSocket();
    const { activeChatUser } = useStore.getState();

    if (!socket.connected) {
      alert("Not connected to server!");
      return;
    }

    const fileId = Math.random().toString(36).slice(2, 9);
    const chunkSize = 65536; // 64KB chunks for faster transfer
    let sentBytes = 0;
    const startTime = Date.now();

    // Initialize transfer tracking
    setTransfers((prev) => ({
      ...prev,
      [fileId]: {
        fileName: file.name,
        fileSize: file.size,
        progress: 0,
        speed: "0",
        eta: 0,
        status: "sending",
        sentBytes: 0,
      },
    }));

    // Send file metadata
    socket.emit("file_metadata", {
      fileId,
      fileName: file.name,
      fileSize: file.size,
      toSocketId: activeChatUser?.socketId,
    });

    // Read and send file in chunks
    const reader = new FileReader();
    const totalChunks = Math.ceil(file.size / chunkSize);
    let currentChunk = 0;

    reader.onload = (e) => {
      const chunk = e.target.result;

      // Convert to base64 for socket.io transmission
      const base64Chunk = btoa(String.fromCharCode(...new Uint8Array(chunk)));

      socket.emit("file_chunk", {
        fileId,
        chunk: base64Chunk,
        chunkIndex: currentChunk,
        toSocketId: activeChatUser?.socketId,
      });

      sentBytes += chunk.byteLength;
      currentChunk++;

      const elapsed = (Date.now() - startTime) / 1000;
      const speed = sentBytes / elapsed;
      const remaining = file.size - sentBytes;
      const eta = Math.ceil(remaining / speed);
      const progress = Math.round((sentBytes / file.size) * 100);

      setTransfers((prev) => ({
        ...prev,
        [fileId]: {
          ...prev[fileId],
          progress,
          speed: (speed / 1024 / 1024).toFixed(2),
          eta,
          sentBytes,
        },
      }));

      // Read next chunk
      if (currentChunk < totalChunks) {
        const start = currentChunk * chunkSize;
        const end = Math.min(start + chunkSize, file.size);
        reader.readAsArrayBuffer(file.slice(start, end));
      } else {
        // Send completion signal
        socket.emit("file_complete", {
          fileId,
          toSocketId: activeChatUser?.socketId,
        });

        setTransfers((prev) => ({
          ...prev,
          [fileId]: { ...prev[fileId], status: "sent" },
        }));

        // Remove after 2 seconds
        setTimeout(() => {
          setTransfers((prev) => {
            const updated = { ...prev };
            delete updated[fileId];
            return updated;
          });
        }, 2000);
      }
    };

    reader.onerror = () => {
      alert("Error reading file!");
    };

    // Start reading
    const end = Math.min(chunkSize, file.size);
    reader.readAsArrayBuffer(file.slice(0, end));
  };

  return {
    sendFile,
    transfers,
  };
}
