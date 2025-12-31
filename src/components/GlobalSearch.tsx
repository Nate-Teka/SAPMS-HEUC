"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Calculator,
  Calendar,
  Settings,
  User,
  BookOpen,
  GraduationCap,
  Search,
  LayoutDashboard,
} from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useGlobalSearch } from "@/lib/api/search/search.hooks";
import { useDebounce } from "@/hooks/useDebounce";
import { useCurrentUser } from "@/lib/api/auth/auth.hooks";
import { ScrollArea } from "./ui/scroll-area";

export function GlobalSearch() {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const debouncedQuery = useDebounce(query, 300);
  const router = useRouter();

  const { data: user } = useCurrentUser();
  const userRole = user?.roles?.[0] || user?.roles || "GUEST";

  const { data, isLoading } = useGlobalSearch(debouncedQuery);

  const dashboardUrl = React.useMemo(() => {
    switch (userRole) {
      case "DEPARTMENT_HEAD":
        return "/department-head";
      case "REGISTRAR":
        return "/registrar";
      case "SYSTEM_ADMIN":
        return "/admin";
      case "INSTRUCTOR":
        return "/instructor";
      case "STUDENT":
        return "/student";
      default:
        return "/dashboard";
    }
  }, [userRole]);

  const handleSelect = (item: any) => {
    let targetUrl = item.url;

    if (item.type === "STUDENT") {
      switch (userRole) {
        case "REGISTRAR":
        case "SYSTEM_ADMIN":
          targetUrl = `/registrar/students?search=${item.subtitle}`;
          break;
        case "DEPARTMENT_HEAD":
          targetUrl = `/department-head/studentperformance?search=${item.subtitle}`;
          break;
        case "INSTRUCTOR":
          targetUrl = `/instructor/courses?search=${item.subtitle}`;
          break;
        case "STUDENT":
          targetUrl = `/student/profile`;
          break;
      }
    } else if (item.type === "COURSE") {
      switch (userRole) {
        case "DEPARTMENT_HEAD":
          targetUrl = `/department-head/course-management?search=${item.subtitle}`;
          break;
        case "REGISTRAR":
          targetUrl = `/registrar/semesters`;
          break;
      }
    }

    setOpen(false);
    router.push(targetUrl);
  };

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  return (
    <ScrollArea className="h-full w-full overflow-auto scrollbar-none">
      <>
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input hover:bg-accent hover:text-accent-foreground px-4 py-2 relative h-9 w-full justify-start rounded-[0.5rem] bg-muted/50 text-sm font-normal text-muted-foreground shadow-none sm:pr-12 md:w-64 lg:w-80"
        >
          <Search className="h-4 w-4 mr-2" />
          <span className="hidden lg:inline-flex">Search...</span>
          <kbd className="pointer-events-none absolute right-[0.3rem] top-[0.3rem] hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
            <span className="text-xs">⌘</span>K
          </kbd>
        </button>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="p-0 overflow-hidden sm:max-w-[550px]">
            <Command shouldFilter={false} className="h-[450px]">
              <CommandInput
                placeholder="Search students, courses, instructors..."
                value={query}
                onValueChange={setQuery}
              />
              <CommandList>
                {isLoading ? (
                  <div className="py-6 text-center text-sm text-muted-foreground">
                    Searching...
                  </div>
                ) : (
                  !data?.students?.length &&
                  !data?.courses?.length &&
                  !data?.instructors?.length &&
                  query.length > 1 && (
                    <CommandEmpty>No results found.</CommandEmpty>
                  )
                )}

                {!query && (
                  <CommandGroup heading="Quick Links">
                    <CommandItem
                      value="dashboard"
                      onSelect={() =>
                        handleSelect({ url: dashboardUrl, type: "LINK" })
                      }
                    >
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      <span>Dashboard</span>
                    </CommandItem>
                  </CommandGroup>
                )}

                {data?.students && data.students.length > 0 && (
                  <CommandGroup heading="Students">
                    {data.students.map((student: any) => (
                      <CommandItem
                        key={student.id}
                        value={student.title}
                        onSelect={() => handleSelect(student)}
                      >
                        <GraduationCap className="mr-2 h-4 w-4 text-blue-500" />
                        <span>{student.title}</span>
                        <span className="ml-2 text-xs text-muted-foreground">
                          ({student.subtitle})
                        </span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}

                {data?.courses && data.courses.length > 0 && (
                  <CommandGroup heading="Courses">
                    {data.courses.map((course: any) => (
                      <CommandItem
                        key={course.id}
                        value={course.title}
                        onSelect={() => handleSelect(course)}
                      >
                        <BookOpen className="mr-2 h-4 w-4 text-emerald-500" />
                        <span>{course.title}</span>
                        <span className="ml-2 text-xs text-muted-foreground">
                          {course.subtitle}
                        </span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
              </CommandList>
            </Command>
          </DialogContent>
        </Dialog>
      </>
    </ScrollArea>
  );
}
