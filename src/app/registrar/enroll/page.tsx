"use client";

import * as React from "react";
import { 
  BookOpen, 
  CheckCircle2, 
  GraduationCap, 
  Layers, 
  Loader2, 
  Search, 
  Users 
} from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

// API Hooks
import { useGetSections } from "@/lib/api/section/section.hooks";
import { useGetAllSemesters } from "@/lib/api/academic-semester/academic-semester.hooks";
import { useBulkEnroll } from "@/lib/api/enrollment/enrollement.hooks";

export default function EnrollmentDashboardPage() {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [selectedSemesterId, setSelectedSemesterId] = React.useState<string>("");

  // --- 1. Fetch Data ---
  const { data: sections = [], isLoading: loadingSections } = useGetSections();
  const { data: semesters = [], isLoading: loadingSemesters } = useGetAllSemesters();
  
  // --- 2. Setup Enrollment Mutation ---
  const { mutate: bulkEnroll, isPending } = useBulkEnroll();
  const [processingId, setProcessingId] = React.useState<number | null>(null);

  // Auto-select current semester
  React.useEffect(() => {
    if (semesters.length > 0 && !selectedSemesterId) {
      const current = semesters.find(s => s.isCurrent);
      if (current) setSelectedSemesterId(current.id.toString());
    }
  }, [semesters, selectedSemesterId]);

  // --- 3. Filter Logic ---
  const filteredSections = sections.filter(section => 
    section.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (section.programName && section.programName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // --- 4. Handler ---
  const handleEnroll = (sectionId: number) => {
    if (!selectedSemesterId) return;
    setProcessingId(sectionId);
    
    bulkEnroll({
      sectionId: sectionId,
      semesterId: Number(selectedSemesterId)
    }, {
      onSettled: () => setProcessingId(null) // Reset loading state when done
    });
  };

  return (
    <div className="container mx-auto py-8 space-y-8">
      
      {/* --- Page Header --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Enrollment Operations</h1>
          <p className="text-muted-foreground">
            Batch enroll students into courses for the upcoming semester.
          </p>
        </div>
        
        {/* Semester Selector Control */}
        <div className="flex items-center gap-3 bg-muted/40 p-2 rounded-lg border">
            <span className="text-sm font-medium text-muted-foreground pl-2">Target Semester:</span>
            <div className="w-[250px]">
                <Select value={selectedSemesterId} onValueChange={setSelectedSemesterId} disabled={loadingSemesters}>
                    <SelectTrigger className="bg-background">
                        <SelectValue placeholder="Select Semester" />
                    </SelectTrigger>
                    <SelectContent>
                        {semesters.map(s => (
                            <SelectItem key={s.id} value={s.id.toString()}>
                                {s.name} {s.isCurrent && <span className="ml-2 text-muted-foreground">(Current)</span>}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
      </div>

      <Separator />

      {/* --- Filter Bar --- */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
                placeholder="Search sections by name or program..."
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <div className="text-sm text-muted-foreground">
            Showing <strong>{filteredSections.length}</strong> sections
        </div>
      </div>

      {/* --- Main Content Grid --- */}
      {loadingSections ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map(i => <div key={i} className="h-48 rounded-xl bg-muted/20 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSections.map((section) => (
                <Card key={section.id} className="flex flex-col border-l-4 border-l-primary/20 hover:border-l-primary transition-all shadow-sm hover:shadow-md">
                    <CardHeader className="pb-3">
                        <div className="flex justify-between items-start">
                            <Badge variant="secondary" className="mb-2">
                                Year {section.yearLevel}
                            </Badge>
                            <Badge variant="outline" className="text-muted-foreground font-normal">
                                Cap: {section.capacity}
                            </Badge>
                        </div>
                        <CardTitle className="text-xl">{section.name}</CardTitle>
                        <CardDescription className="line-clamp-1">
                            {section.programName}
                        </CardDescription>
                    </CardHeader>
                    
                    <CardContent className="flex-1">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Users className="h-4 w-4" />
                                <span>Active Students</span>
                            </div>
                            <div className="font-medium text-right">
                                {/* If backend sends student count, show it here. Else placeholder */}
                                --
                            </div>
                            
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <BookOpen className="h-4 w-4" />
                                <span>Program Type</span>
                            </div>
                            <div className="font-medium text-right">Regular</div>
                        </div>
                    </CardContent>

                    <CardFooter className="pt-2">
                        <Button 
                            className="w-full" 
                            onClick={() => handleEnroll(section.id)}
                            disabled={!selectedSemesterId || (isPending && processingId !== null)}
                        >
                            {processingId === section.id ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <Layers className="mr-2 h-4 w-4" />
                                    Enroll Section
                                </>
                            )}
                        </Button>
                    </CardFooter>
                </Card>
            ))}
        </div>
      )}

      {filteredSections.length === 0 && !loadingSections && (
         <div className="text-center py-12 border-2 border-dashed rounded-lg bg-muted/10">
            <GraduationCap className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">No Sections Found</h3>
            <p className="text-muted-foreground">Try adjusting your search terms.</p>
         </div>
      )}
    </div>
  );
}