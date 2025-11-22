"use client";

import { useState } from "react";
import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "./ui/input";
import { Checkbox } from "@/components/ui/checkbox";

// 👇 Sortable row component
function SortableRow({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <TableRow ref={setNodeRef} style={style}>
      <TableCell
        className="cursor-grab text-muted-foreground w-8"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="w-4 h-4" />
      </TableCell>
      {children}
    </TableRow>
  );
}

export default function UserTableWithDrag() {
  const [users, setUsers] = useState([
    {
      id: "1",
      username: "mikiyo",
      fullName: "Mikiyo Stone",
      email: "miki.stone@example.com",
      role: "STUDENT",
      status: "Active",
    },
    {
      id: "2",
      username: "andrew",
      fullName: "Andrew Bekele",
      email: "andrew@example.com",
      role: "INSTRUCTOR",
      status: "Inactive",
    },
    {
      id: "3",
      username: "hanna",
      fullName: "Hanna Yonas",
      email: "hanna@example.com",
      role: "ADMIN",
      status: "Active",
    },
  ]);

  const [visibleColumns, setVisibleColumns] = useState({
    username: true,
    fullName: true,
    email: true,
    role: true,
    status: true,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  const toggleColumn = (key: keyof typeof visibleColumns) => {
    setVisibleColumns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      setUsers((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const filteredUsers = users.filter((user) =>
    Object.entries(visibleColumns)
      .filter(([_, isVisible]) => isVisible)
      .some(([key]) =>
        user[key as keyof typeof user]
          .toString()
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      )
  );

  const toggleSelectAll = () => {
    if (selectedRows.length === filteredUsers.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(filteredUsers.map((u) => u.id));
    }
  };

  const toggleRow = (id: string) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
    );
  };

  return (
    <div className="p-6 bg-background text-foreground">
      <div className="flex flex-col gap-4 mb-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold">User Management</h2>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">Customize Columns</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              {Object.keys(visibleColumns).map((key) => (
                <DropdownMenuCheckboxItem
                  key={key}
                  checked={visibleColumns[key as keyof typeof visibleColumns]}
                  onCheckedChange={() =>
                    toggleColumn(key as keyof typeof visibleColumns)
                  }
                >
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Input
            placeholder="Search users..."
            className="w-full sm:w-64"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={filteredUsers.map((u) => u.id)}
            strategy={verticalListSortingStrategy}
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8" />
                  <TableHead className="w-8 border-r">
                    <Checkbox
                      checked={
                        selectedRows.length === filteredUsers.length &&
                        filteredUsers.length > 0
                      }
                      indeterminate={
                        selectedRows.length > 0 &&
                        selectedRows.length < filteredUsers.length
                      }
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  {visibleColumns.username && (
                    <TableHead className="border-r">Username</TableHead>
                  )}
                  {visibleColumns.fullName && (
                    <TableHead className="border-r">Full Name</TableHead>
                  )}
                  {visibleColumns.email && (
                    <TableHead className="border-r">Email</TableHead>
                  )}
                  {visibleColumns.role && (
                    <TableHead className="border-r">Role</TableHead>
                  )}
                  {visibleColumns.status && (
                    <TableHead className="border-r">Status</TableHead>
                  )}
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredUsers.map((user) => (
                  <SortableRow key={user.id} id={user.id}>
                    <TableCell className="w-8 border-r">
                      <Checkbox
                        checked={selectedRows.includes(user.id)}
                        onCheckedChange={() => toggleRow(user.id)}
                      />
                    </TableCell>
                    {visibleColumns.username && (
                      <TableCell className="border-r">
                        {user.username}
                      </TableCell>
                    )}
                    {visibleColumns.fullName && (
                      <TableCell className="border-r">
                        {user.fullName}
                      </TableCell>
                    )}
                    {visibleColumns.email && (
                      <TableCell className="border-r">{user.email}</TableCell>
                    )}
                    {visibleColumns.role && (
                      <TableCell className="border-r">{user.role}</TableCell>
                    )}
                    {visibleColumns.status && (
                      <TableCell className="border-r">
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${
                            user.status === "Active"
                              ? "bg-green-500/20 text-green-400"
                              : "bg-red-500/20 text-red-400"
                          }`}
                        >
                          {user.status}
                        </span>
                      </TableCell>
                    )}
                  </SortableRow>
                ))}
              </TableBody>
            </Table>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
