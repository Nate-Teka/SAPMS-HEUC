// src/components/user-management/UserActionsMenu.tsx
"use client";

import React from "react";
import { ApiUser } from "@/types";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Edit, Eye, MoreHorizontal, Trash } from "lucide-react";

type Props = {
  user: ApiUser;
};

export default function UserActionsMenu({ user }: Props) {
  const handleView = () => {
    // Implement navigation to view page, e.g. router.push(`/users/${user.id}`)
    console.log("view", user.id);
  };

  const handleEdit = () => {
    console.log("edit", user.id);
  };

  const handleDelete = async () => {
    // implement delete confirmation + api call
    if (!confirm(`Delete user ${user.username}?`)) return;
    try {
      // await userService.deleteUser(user.id)
      console.log("deleted", user.id);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <span className="sr-only">Open actions</span>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem onClick={handleView}>
          <Eye className="mr-2 h-4 w-4" /> View
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleEdit}>
          <Edit className="mr-2 h-4 w-4" /> Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleDelete} className="text-destructive">
          <Trash className="mr-2 h-4 w-4" /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Note: remember to import MoreHorizontal, Eye, Edit, Trash above:
// import { MoreHorizontal, Eye, Edit, Trash } from "lucide-react";
