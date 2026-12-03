/** Both variants are rendered; CSS shows the one matching the active theme. */
export function Logo() {
  const size = { width: 520, height: 170 };
  return (
    <span className="logo-swap">
      <img className="logo logo--light" src="/logo-light.webp" alt="BS INS" {...size} />
      <img className="logo logo--dark" src="/logo-dark.webp" alt="" {...size} />
    </span>
  );
}
