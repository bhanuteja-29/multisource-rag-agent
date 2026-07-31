export default function UserMessage({ message }) {
  return (
    <div className="d-flex justify-content-end mb-3">

      <div
        className="p-3 rounded-4"
        style={{
          backgroundColor: " rgba(255, 255, 255, 0.08)",
          color: "white",
          maxWidth: "70%"
        }}
      >
        {message}
      </div>

    </div>
  );
}