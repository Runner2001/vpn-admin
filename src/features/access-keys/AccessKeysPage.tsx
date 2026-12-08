import { Copy } from "lucide-react";
import { StatusBadge, UsageCell, DataTable as Table } from "../../components/ui";
import type { AccessKeyItem } from "../../types";
import type { AppPageContext } from "../../types/AppPageContext";

/** Access Keys dashboard view. Business operations remain in the app controller/API layer. */
export function AccessKeysPage({ context }: { context: AppPageContext }) {
  const { accessKeys, handleRevokeKey, filterBySearch, copied, copyText } = context;
  return (
            <div className="space-y-5">
              <h3 className="font-semibold text-slate-800">Outline Access Keys</h3>
              <Table
                columns={[
                  "ID",
                  "Customer",
                  "Server",
                  "Outline Key ID",
                  "Data",
                  "Access Link",
                  "Status",
                  "Action",
                ]}
                rows={filterBySearch(
                  accessKeys as unknown as Record<string, unknown>[]
                ).map((raw) => {
                  const k = raw as unknown as AccessKeyItem;
                  return [
                    k.id,
                    k.customer,
                    k.server || "—",
                    k.outlineKeyId,
                    <UsageCell
                      key={`usage-${k.id}`}
                      used={k.usedGB}
                      limit={k.dataLimitGB && k.dataLimitGB > 0 ? k.dataLimitGB : null}
                      remaining={k.remainingGB}
                    />,
                    k.status === "Active" && k.accessUrl ? (
                      <button
                        key={`copy-${k.id}`}
                        onClick={() => copyText(k.accessUrl as string, `key-${k.id}`)}
                        className="text-blue-600 font-medium hover:underline inline-flex items-center gap-1"
                      >
                        <Copy size={14} />
                        {copied === `key-${k.id}` ? "Copied!" : "Copy link"}
                      </button>
                    ) : (
                      "—"
                    ),
                    <StatusBadge key={k.id} status={k.status} />,
                    k.status === "Active" ? (
                      <button
                        key={`rev-${k.id}`}
                        onClick={() => handleRevokeKey(k.id)}
                        className="text-red-600 font-medium hover:underline"
                      >
                        Revoke
                      </button>
                    ) : (
                      "—"
                    ),
                  ];
                })}
              />
            </div>
          );
}
