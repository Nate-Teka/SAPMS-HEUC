"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react"; // Import React for the Fragment
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"; 

export default function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter((x) => x);
  const formatSegment = (str: string) => {
    return str
      .replace(/-/g, " ") 
      .replace(/\b\w/g, (c) => c.toUpperCase()); 
  };

  return (
    <Breadcrumb className="text-sm">
      <BreadcrumbList>
        {/* 1. Static Home Link */}
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="/">Home</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>

        {/* 2. Dynamic Segments */}
        {segments.map((segment, i) => {
          const href = "/" + segments.slice(0, i + 1).join("/");
          const isLast = i === segments.length - 1;

          return (
            // Use React.Fragment to group Separator + Item for each loop
            <React.Fragment key={href}>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {isLast ? (
                  // Last item is the current page (plain text)
                  <BreadcrumbPage>
                    {formatSegment(segment)}
                  </BreadcrumbPage>
                ) : (
                  // All other items are links
                  <BreadcrumbLink asChild>
                    <Link href={href}>{formatSegment(segment)}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}