"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  User, Lock, Camera, Loader2, Save, Mail, Shield, AlertTriangle 
} from "lucide-react";
import { toast } from "sonner";

import { useCurrentUser, useUpdateProfile, useChangePassword } from "@/lib/api/auth/auth.hooks";
import { Button } from "@/components/ui/button";
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// --- Validation Schemas ---

const profileSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  phoneNumber: z.string().optional(),
  gender: z.string().min(1, "Gender is required"),
  profilePictureUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().min(8, "Confirm Password is required"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const { data: user, isLoading } = useCurrentUser();

  if (isLoading) return <ProfileSkeleton />;
  if (!user) return null;

  const fullName = `${user.firstName} ${user.lastName}`;
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`;

  return (
    <div className="flex min-h-screen w-full flex-col p-6 md:p-10 space-y-8 animate-in fade-in duration-500 bg-background/50">
      
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Account Settings</h1>
        <p className="text-muted-foreground">
          Update your profile details and manage security.
        </p>
      </div>

      <Separator />

      <div className="grid gap-8 md:grid-cols-[300px_1fr]">
        
        {/* LEFT COLUMN: Read-Only Identity Card */}
        <div className="flex flex-col gap-6">
          <Card className="border-border shadow-sm overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
            <CardHeader className="relative items-center pb-2 -mt-12">
              <Avatar className="h-24 w-24 border-4 border-background shadow-md">
                <AvatarImage src={user.avatarUrl || ""} alt={user.username} />
                <AvatarFallback className="text-2xl bg-muted text-foreground font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="text-center mt-3 space-y-1">
                <h3 className="font-bold text-xl">{fullName}</h3>
                <p className="text-sm text-muted-foreground font-mono">@{user.username}</p>
              </div>
            </CardHeader>
            <CardContent className="text-sm space-y-4 pt-4">
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div className="overflow-hidden">
                  <p className="text-xs text-muted-foreground font-medium uppercase">Email</p>
                  <p className="truncate font-medium" title={user.email}>{user.email}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase">Role</p>
                </div>
              </div>

              <Alert variant="default" className="bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-900 dark:text-blue-300">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle className="text-xs font-bold">Read-Only Fields</AlertTitle>
                <AlertDescription className="text-xs">
                  To ensure academic integrity, Name, Email, and Role cannot be changed.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: Editable Forms */}
        <div className="flex-1">
          <Tabs defaultValue="general" className="space-y-6">
            <TabsList className="bg-muted/50 p-1 h-auto w-full justify-start border-b rounded-none bg-transparent px-0">
              <TabsTrigger 
                value="general" 
                className="gap-2 px-6 py-2 rounded-t-lg data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-b-none"
              >
                <User className="h-4 w-4" /> General Profile
              </TabsTrigger>
              <TabsTrigger 
                value="security" 
                className="gap-2 px-6 py-2 rounded-t-lg data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-b-none"
              >
                <Lock className="h-4 w-4" /> Password & Security
              </TabsTrigger>
            </TabsList>

            <TabsContent value="general">
              <ProfileForm user={user} />
            </TabsContent>

            <TabsContent value="security">
              <SecurityForm />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

// --- Component: General Profile Form ---
function ProfileForm({ user }: { user: any }) {
  const { mutate: updateProfile, isPending } = useUpdateProfile();
  
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: user.username || "",
      phoneNumber: user.phoneNumber || "",
      gender: user.gender || "",
      profilePictureUrl: user.profilePictureUrl || "",
    },
  });

  const onSubmit = (data: ProfileFormValues) => {
    updateProfile(data, {
      onSuccess: () => toast.success("Profile updated successfully"),
      onError: (err: any) => {
        // Handle "Username already taken" error from backend
        const msg = err?.response?.data?.message || "Failed to update profile";
        toast.error(msg);
      },
    });
  };

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle>Edit Profile Details</CardTitle>
        <CardDescription>
          Update your contact information and display preferences.
        </CardDescription>
      </CardHeader>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <CardContent className="space-y-6">
          
          <div className="grid gap-2">
            <Label htmlFor="username">Username</Label>
            <Input id="username" {...form.register("username")} />
            <p className="text-[0.8rem] text-muted-foreground">
              This is your unique display name in the system.
            </p>
            {form.formState.errors.username && (
              <p className="text-sm text-red-500">{form.formState.errors.username.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" {...form.register("phoneNumber")} placeholder="+1234567890" />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="gender">Gender</Label>
              <Select 
                onValueChange={(val) => form.setValue("gender", val)} 
                defaultValue={user.gender}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MALE">Male</SelectItem>
                  <SelectItem value="FEMALE">Female</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.gender && (
                <p className="text-sm text-red-500">{form.formState.errors.gender.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="picUrl">Profile Picture URL</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Camera className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  id="picUrl" 
                  {...form.register("profilePictureUrl")} 
                  className="pl-9" 
                  placeholder="https://..." 
                />
              </div>
            </div>
            <p className="text-[0.8rem] text-muted-foreground">
              Paste a direct link to an image (e.g., from Imgur or Gravatar).
            </p>
          </div>

        </CardContent>
        <CardFooter className="border-t bg-muted/20 px-6 py-4">
          <Button type="submit" disabled={isPending} className="ml-auto">
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" /> Save Changes
              </>
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

// --- Component: Security Form ---
function SecurityForm() {
  const { mutate: changePassword, isPending } = useChangePassword();

  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  });

  const onSubmit = (data: PasswordFormValues) => {
    changePassword(
      { 
        currentPassword: data.currentPassword, 
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword 
      }, 
      {
        onSuccess: () => {
          toast.success("Password changed successfully");
          form.reset();
        },
        onError: (err: any) => {
           const msg = err?.response?.data?.message || "Failed to change password";
           toast.error(msg);
        },
      }
    );
  };

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle>Change Password</CardTitle>
        <CardDescription>
          Ensure your account stays secure by using a strong password.
        </CardDescription>
      </CardHeader>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="currentPassword">Current Password</Label>
            <Input 
              id="currentPassword" 
              type="password" 
              {...form.register("currentPassword")} 
            />
            {form.formState.errors.currentPassword && (
              <p className="text-sm text-red-500">{form.formState.errors.currentPassword.message}</p>
            )}
          </div>

          <Separator className="my-2" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <Input 
                id="newPassword" 
                type="password" 
                {...form.register("newPassword")} 
              />
              {form.formState.errors.newPassword && (
                <p className="text-sm text-red-500">{form.formState.errors.newPassword.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input 
                id="confirmPassword" 
                type="password" 
                {...form.register("confirmPassword")} 
              />
              {form.formState.errors.confirmPassword && (
                <p className="text-sm text-red-500">{form.formState.errors.confirmPassword.message}</p>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t bg-muted/20 px-6 py-4">
          <Button type="submit" disabled={isPending} className="ml-auto bg-orange-600 hover:bg-orange-700 text-white">
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Updating...
              </>
            ) : (
              <>
                <Lock className="mr-2 h-4 w-4" /> Update Password
              </>
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

// --- Skeleton Loader ---
function ProfileSkeleton() {
  return (
    <div className="p-8 space-y-8 w-full max-w-5xl mx-auto">
      <Skeleton className="h-8 w-64" />
      <div className="grid gap-8 md:grid-cols-[300px_1fr]">
        <Skeleton className="h-[400px] w-full rounded-xl" />
        <div className="space-y-6">
          <div className="flex gap-4">
             <Skeleton className="h-10 w-32" />
             <Skeleton className="h-10 w-32" />
          </div>
          <Skeleton className="h-[300px] w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}