import { Link } from "react-router-dom";
import { cn } from "../../cn";

type UserLinkProps = {
  userId?: number;
  className?: string;
  children: React.ReactNode;
};

/** Wraps a name or picture so it opens that person's page. */
export default function UserLink({ userId, className, children }: UserLinkProps) {
  if (userId === undefined) return <div className={className}>{children}</div>;
  return (
    <Link
      to={`/profile/${userId}`}
      // The whole card may be clickable, so keep this click to the link.
      onClick={(e) => e.stopPropagation()}
      className={cn("hover:opacity-75 transition-opacity", className)}
    >
      {children}
    </Link>
  );
}
