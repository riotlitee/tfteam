import { Link } from "@tanstack/react-router";
import { Compass } from "lucide-react";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import type { ExplorerFilter } from "@/lib/explorer/engine";

interface ExplorerButtonProps {
  filters: ExplorerFilter[];
  /** What the Explorer adds to the page the button is on. */
  title: string;
  size?: ComponentProps<typeof Button>["size"];
}

/** Opens the Explorer on `filters`. */
export function ExplorerButton({ filters, title, size }: ExplorerButtonProps) {
  return (
    <Button asChild variant="outline" size={size}>
      <Link to="/explorer" search={{ filters }} title={title}>
        <Compass /> Open in Explorer
      </Link>
    </Button>
  );
}
