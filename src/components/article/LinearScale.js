export default function LinearScale({ value }) {
  const clamped = Math.max(-2, Math.min(2, value));
  const position = ((clamped + 2) / 4) * 100;

  return (
    <div className='scale' style={{ width: 400 }}>
      <div
        style={{
          position: "relative",
          height: 16,
          borderRadius: 8,
          background:
            "linear-gradient(to right, #2563eb 0%, #f3f4f6 50%, #dc2626 100%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: `${position}%`,
            top: -4,
            transform: "translateX(-50%)",
            width: 12,
            height: 24,
            borderRadius: 3,
            background: "#111827",
          }}
        />
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 8,
        }}
      >
        <span>-2</span>
        <span>0</span>
        <span>+2</span>
      </div>
    </div>
  );
}