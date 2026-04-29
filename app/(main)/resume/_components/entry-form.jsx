// app/resume/_components/entry-form.jsx
"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, parse } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { entrySchema } from "@/app/lib/schema";
import {
  Sparkles,
  PlusCircle,
  X,
  Pencil,
  Loader2,
  Zap,
  CalendarDays,
  BriefcaseBusiness,
} from "lucide-react";
import { improveWithAI, generateBulletPoints } from "@/actions/resume";
import { toast } from "sonner";
import useFetch from "@/hooks/use-fetch";

const formatDisplayDate = (dateString) => {
  if (!dateString) return "";
  const date = parse(dateString, "yyyy-MM", new Date());
  return format(date, "MMM yyyy");
};

export function EntryForm({ type, entries, onChange }) {
  const [isAdding, setIsAdding] = useState(false);

  const {
    register,
    handleSubmit: handleValidation,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm({
    resolver: zodResolver(entrySchema),
    defaultValues: {
      title: "",
      organization: "",
      startDate: "",
      endDate: "",
      description: "",
      current: false,
    },
  });

  const current = watch("current");

  const handleAdd = handleValidation((data) => {
    const formattedEntry = {
      ...data,
      startDate: formatDisplayDate(data.startDate),
      endDate: data.current ? "" : formatDisplayDate(data.endDate),
    };

    onChange([...entries, formattedEntry]);

    reset();
    setIsAdding(false);
  });

  const handleDelete = (index) => {
    const newEntries = entries.filter((_, i) => i !== index);
    onChange(newEntries);
  };

  const {
    loading: isImproving,
    fn: improveWithAIFn,
    data: improvedContent,
    error: improveError,
  } = useFetch(improveWithAI);

  const {
    loading: isGeneratingBullets,
    fn: generateBulletPointsFn,
    data: generatedBullets,
    error: bulletError,
  } = useFetch(generateBulletPoints);

  useEffect(() => {
    if (improvedContent && !isImproving) {
      setValue("description", improvedContent);
      toast.success("Description improved successfully!");
    }
    if (improveError) {
      toast.error(improveError.message || "Failed to improve description");
    }
  }, [improvedContent, improveError, isImproving, setValue]);

  useEffect(() => {
    if (generatedBullets && !isGeneratingBullets) {
      const bulletText = generatedBullets.join("\n");
      setValue("description", bulletText);
      toast.success("Bullet points generated!");
    }
    if (bulletError) {
      toast.error(bulletError.message || "Failed to generate bullet points");
    }
  }, [generatedBullets, bulletError, isGeneratingBullets, setValue]);

  const handleImproveDescription = async () => {
    const description = watch("description");
    if (!description) {
      toast.error("Please enter a description first");
      return;
    }

    await improveWithAIFn({
      current: description,
      type: type.toLowerCase(),
    });
  };

  const handleGenerateBullets = async () => {
    const description = watch("description");
    if (!description) {
      toast.error("Please enter a description first");
      return;
    }

    await generateBulletPointsFn({
      description,
      type: type.toLowerCase(),
    });
  };

  return (
    <div className="space-y-5 rounded-2xl border border-border/60 bg-background/80 p-4 shadow-sm md:p-5">
      <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {type}
          </p>
          <p className="text-sm text-muted-foreground">
            Add polished {type.toLowerCase()} entries and keep the section organized.
          </p>
        </div>
        <Badge variant="secondary">{entries.length} saved</Badge>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {entries.length === 0 ? (
          <Card className="xl:col-span-2 border-dashed border-border/60 bg-muted/20">
            <CardContent className="flex min-h-40 flex-col items-center justify-center gap-3 py-10 text-center">
              <div className="rounded-full border border-border/60 bg-background p-3">
                <BriefcaseBusiness className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="space-y-1">
                <p className="font-medium">No {type.toLowerCase()} added yet</p>
                <p className="text-sm text-muted-foreground">
                  Create your first entry to start building this section.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          entries.map((item, index) => (
            <Card
              key={index}
              className="group overflow-hidden border-border/60 bg-gradient-to-br from-background to-muted/30 transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="h-1 bg-gradient-to-r from-primary/80 via-primary to-primary/40" />
              <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pb-3">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle className="text-base font-semibold leading-tight">
                      {item.title}
                    </CardTitle>
                    <Badge variant="outline" className="text-xs">
                      {type}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {item.organization}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  onClick={() => handleDelete(index)}
                  className="shrink-0 opacity-70 transition-opacity hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-background px-2.5 py-1">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {item.current
                      ? `${item.startDate} - Present`
                      : `${item.startDate} - ${item.endDate}`}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-background px-2.5 py-1">
                    <Pencil className="h-3.5 w-3.5" />
                    Saved entry
                  </span>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {isAdding && (
        <Card className="overflow-hidden border-border/60 bg-gradient-to-br from-background to-muted/20 shadow-sm xl:col-span-2">
          <div className="h-1 bg-gradient-to-r from-primary via-primary/80 to-primary/40" />
          <CardHeader className="space-y-2 border-b border-border/60 pb-4">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-lg">Add {type}</CardTitle>
              <Badge variant="secondary">Draft mode</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Fill in the details below, then let AI help tighten the wording.
            </p>
          </CardHeader>
          <CardContent className="space-y-5 pt-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Title / Position</label>
                <Input
                  placeholder="Title/Position"
                  {...register("title")}
                  error={errors.title}
                />
                {errors.title && (
                  <p className="text-sm text-red-500">{errors.title.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Organization / Company</label>
                <Input
                  placeholder="Organization/Company"
                  {...register("organization")}
                  error={errors.organization}
                />
                {errors.organization && (
                  <p className="text-sm text-red-500">
                    {errors.organization.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Start Date</label>
                <Input
                  type="month"
                  {...register("startDate")}
                  error={errors.startDate}
                />
                {errors.startDate && (
                  <p className="text-sm text-red-500">
                    {errors.startDate.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">End Date</label>
                <Input
                  type="month"
                  {...register("endDate")}
                  disabled={current}
                  error={errors.endDate}
                />
                {errors.endDate && (
                  <p className="text-sm text-red-500">
                    {errors.endDate.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-background/80 px-3 py-2">
              <input
                type="checkbox"
                id="current"
                {...register("current")}
                onChange={(e) => {
                  setValue("current", e.target.checked);
                  if (e.target.checked) {
                    setValue("endDate", "");
                  }
                }}
              />
              <label htmlFor="current" className="text-sm font-medium">
                Current {type}
              </label>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Description</label>
              <Textarea
                placeholder={`Description of your ${type.toLowerCase()}`}
                className="h-36"
                {...register("description")}
                error={errors.description}
              />
              {errors.description && (
                <p className="text-sm text-red-500">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2 rounded-xl border border-dashed border-border/60 bg-muted/20 p-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleGenerateBullets}
                disabled={isGeneratingBullets || !watch("description")}
              >
                {isGeneratingBullets ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Zap className="h-4 w-4 mr-2" />
                    Generate Bullets
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleImproveDescription}
                disabled={isImproving || !watch("description")}
              >
                {isImproving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Improving...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Improve with AI
                  </>
                )}
              </Button>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col-reverse gap-2 border-t border-border/60 bg-muted/10 px-6 py-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                reset();
                setIsAdding(false);
              }}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleAdd} className="shadow-sm">
              <PlusCircle className="h-4 w-4 mr-2" />
              Add Entry
            </Button>
          </CardFooter>
        </Card>
      )}

      {!isAdding && (
        <Button
          className="w-full border-dashed"
          variant="outline"
          onClick={() => setIsAdding(true)}
        >
          <PlusCircle className="h-4 w-4 mr-2" />
          Add {type}
        </Button>
      )}
    </div>
  );
}