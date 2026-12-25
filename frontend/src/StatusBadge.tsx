import type { DeliveryStatus } from "./api";
import { Fish, Float, Hook } from "./Tackle";

export function StatusBadge({ status }: { status: DeliveryStatus }) {
  const Icon = status === "delivered" ? Fish : status === "dead" ? Hook : Float;
  return (
    <span className={`badge badge-${status}`}>
      <Icon />
      <span>{status}</span>
    </span>
  );
}
