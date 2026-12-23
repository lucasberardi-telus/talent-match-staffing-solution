import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { BenchEmployee } from "@/lib/api";

const percent = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });

/** Read-only bench table. Columns are sf_employee's fields; nothing is derived. */
export function BenchTable({ employees }: { employees: BenchEmployee[] }) {
  return (
    // Wide tables scroll inside this region, so the page itself never scrolls sideways.
    <div
      className="overflow-x-auto rounded-lg border focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring"
      role="region"
      aria-label="Bench table"
      tabIndex={0}
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Profile</TableHead>
            <TableHead>Skills</TableHead>
            <TableHead className="text-right">Allocation</TableHead>
            <TableHead>Billable</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {employees.map((employee) => (
            <TableRow key={employee.id}>
              <TableCell className="font-medium">
                {employee.firstName} {employee.lastName}
              </TableCell>
              <TableCell>{employee.role}</TableCell>
              <TableCell className="min-w-56 whitespace-normal text-muted-foreground">
                {employee.profileDesc || <span className="italic">No profile</span>}
              </TableCell>
              <TableCell className="min-w-40 whitespace-normal">
                {employee.skills.length > 0 ? (
                  employee.skills.join(", ")
                ) : (
                  <span className="italic text-muted-foreground">No skills listed</span>
                )}
              </TableCell>
              <TableCell className="text-right tabular-nums">{percent.format(employee.allocation)}%</TableCell>
              <TableCell>{employee.billable ? "Yes" : "No"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
