export default function Button({ variant = "primary", children, ...rest }) {
  const styles = {
    primary: { background: "linear-gradient(90deg,#6A1B9A,#F59E0B)", color: "#fff", border: "none" },
    ghost:   { background: "#fff", color: "#111827", border: "1px solid #e5e7eb" },
  };
  return (
    <button
      {...rest}
      style={{
        ...styles[variant],
        padding: "10px 14px", borderRadius: 12, fontWeight: 700, cursor: "pointer"
      }}
    >
      {children}
    </button>
  );
}
