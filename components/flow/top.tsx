/** The top of an inner page: the title stands in the same current as Home. */
export const Top = ({ children, flow = "drift" }: { children: React.ReactNode; flow?: "drift" | "whirl" | "swirl" }) => (
  <div className="top top-flow" data-flow={flow} data-tone="ink">
    <div className="wrap">{children}</div>
  </div>
);
