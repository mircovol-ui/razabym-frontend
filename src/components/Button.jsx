// Button “sicuro”: per default NON fa submit.
export default function Button({
  type = "button",
  className = "",
  onClick,
  children,
  ...rest
}) {
  return (
    <button type={type} className={className} onClick={onClick} {...rest}>
      {children}
    </button>
  );
}
