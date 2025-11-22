import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { useCreateUser } from "@/lib/api/users/user.hooks";
import * as React from "react";

export const AddUserModal = ({ children }: { children: React.ReactNode }) => {
  const { mutate: createUser } = useCreateUser();
  const [formData, setFormData] = React.useState({
    firstName: "",
    middleName: "",
    lastName: "",
    email: "",
    roles: [] as number[],   // ✅ must be "roles" and numeric
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New User</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            createUser(formData); // ✅ sends { firstName, middleName, lastName, email, roles }
          }}
          className="space-y-4"
        >
          <Input
            name="firstName"
            placeholder="First Name"
            value={formData.firstName}
            onChange={handleChange}
            required
          />
          <Input
            name="middleName"
            placeholder="Middle Name"
            value={formData.middleName}
            onChange={handleChange}
          />
          <Input
            name="lastName"
            placeholder="Last Name"
            value={formData.lastName}
            onChange={handleChange}
            required
          />
          <Input
            name="email"
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          {/* Role selection */}
          <Select
            value={formData.roles[0]?.toString() ?? undefined}
            onValueChange={(val) =>
              setFormData({ ...formData, roles: [parseInt(val, 10)] })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">SYSTEM_ADMIN</SelectItem>
              <SelectItem value="2">STUDENT</SelectItem>
              <SelectItem value="3">INSTRUCTOR</SelectItem>
              <SelectItem value="4">DEPARTMENT_HEAD</SelectItem>
              <SelectItem value="5">PROGRAM_OFFICER</SelectItem>
              <SelectItem value="6">VICE_PRESIDENT</SelectItem>
              <SelectItem value="7">REGISTRAR</SelectItem>
            </SelectContent>
          </Select>

          <DialogFooter>
            <Button type="submit" disabled={formData.roles.length === 0}>
              Create
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};