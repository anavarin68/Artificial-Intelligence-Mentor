"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  BriefcaseIcon,
  LineChart,
  TrendingUp,
  TrendingDown,
  Brain,
  BadgeAlert,
  Target,
  ShieldCheck,
  GitCompareArrows,
  Clock3,
  Sparkles,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

function normalizeNumber(value, fallback = 0) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

function getDemandLevelColor(level) {
  switch ((level || "").toLowerCase()) {
    case "high":
      return "bg-emerald-500";
    case "medium":
      return "bg-amber-500";
    case "low":
      return "bg-rose-500";
    default:
      return "bg-slate-500";
  }
}

function getMarketOutlookInfo(outlook) {
  switch ((outlook || "").toLowerCase()) {
    case "positive":
      return { icon: TrendingUp, color: "text-emerald-500", label: "positive" };
    case "neutral":
      return { icon: LineChart, color: "text-amber-500", label: "neutral" };
    case "negative":
      return { icon: TrendingDown, color: "text-rose-500", label: "negative" };
    default:
      return { icon: LineChart, color: "text-slate-500", label: "unknown" };
  }
}

function formatSalary(value) {
  return `$${Math.round(normalizeNumber(value) / 1000)}k`;
}

function getStageLabel(role) {
  const title = String(role || "").toLowerCase();

  if (/(lead|principal|director|head|vp|manager|architect)/.test(title)) return "Leadership";
  if (/(senior|sr\.|staff|specialist|consultant)/.test(title)) return "Senior";
  if (/(junior|jr\.|entry|associate|analyst)/.test(title)) return "Entry";
  return "Mid";
}

function buildSnapshot(insights, profile, enhancements) {
  return {
    id: `${insights.industry || profile.industry}-${new Date(insights.lastUpdated || Date.now()).toISOString()}`,
    updatedAt: insights.lastUpdated || new Date().toISOString(),
    confidenceScore: enhancements.confidenceScore,
    growthRate: normalizeNumber(insights.growthRate),
    demandLevel: insights.demandLevel,
    marketOutlook: insights.marketOutlook,
    skillGapCoverage: enhancements.skillGapCoverage,
    topSkills: insights.topSkills || [],
    roleClusters: enhancements.roleClusters || [],
  };
}

export default function DashboardView({ insights }) {
  const profile = insights.profile || {};
  const enhancements = insights.enhancements || {};
  const industryKey = insights.industry || profile.industry || "general";
  const storageKey = `industry-insights-history:${industryKey}`;
  const [snapshotHistory, setSnapshotHistory] = useState([]);
  const [isHistoryHydrated, setIsHistoryHydrated] = useState(false);

  const salaryData = useMemo(
    () =>
      (insights.salaryRanges || []).map((range) => ({
        name: range.role,
        min: normalizeNumber(range.min) / 1000,
        max: normalizeNumber(range.max) / 1000,
        median: normalizeNumber(range.median) / 1000,
        location: range.location || profile.locationPreference || "Global",
      })),
    [insights.salaryRanges, profile.locationPreference]
  );

  const topSkills = useMemo(() => insights.topSkills || [], [insights.topSkills]);
  const currentSkills = useMemo(() => profile.skills || [], [profile.skills]);
  const skillGap = useMemo(() => enhancements.skillGaps || [], [enhancements.skillGaps]);
  const actionPlan = useMemo(() => enhancements.actionPlan || [], [enhancements.actionPlan]);
  const comparisonMode = enhancements.comparisonMode || null;

  const OutlookIcon = getMarketOutlookInfo(insights.marketOutlook).icon;
  const outlookColor = getMarketOutlookInfo(insights.marketOutlook).color;
  const outlookLabel = getMarketOutlookInfo(insights.marketOutlook).label;

  const lastUpdatedDate = format(new Date(insights.lastUpdated), "dd/MM/yyyy");
  const nextUpdateDistance = formatDistanceToNow(new Date(insights.nextUpdate), {
    addSuffix: true,
  });

  useEffect(() => {
    try {
      const rawHistory = localStorage.getItem(storageKey);
      const parsedHistory = rawHistory ? JSON.parse(rawHistory) : [];

      if (Array.isArray(parsedHistory)) {
        setSnapshotHistory(parsedHistory);
      }
    } catch (error) {
      console.error("Failed to load industry insight history:", error);
    } finally {
      setIsHistoryHydrated(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!isHistoryHydrated || !insights.lastUpdated) return;

    const currentSnapshot = buildSnapshot(insights, profile, enhancements);

    setSnapshotHistory((currentHistory) => {
      const filteredHistory = currentHistory.filter((item) => item.id !== currentSnapshot.id);
      const nextHistory = [currentSnapshot, ...filteredHistory].slice(0, 6);

      try {
        localStorage.setItem(storageKey, JSON.stringify(nextHistory));
      } catch (error) {
        console.error("Failed to save industry insight history:", error);
      }

      return nextHistory;
    });
  }, [insights, profile, enhancements, storageKey, isHistoryHydrated]);

  const previousSnapshot = snapshotHistory.find((snapshot) => snapshot.id !== buildSnapshot(insights, profile, enhancements).id);
  const confidenceDelta = previousSnapshot
    ? enhancements.confidenceScore - previousSnapshot.confidenceScore
    : 0;
  const growthDelta = previousSnapshot
    ? normalizeNumber(insights.growthRate) - previousSnapshot.growthRate
    : 0;

  const requiredSkills = topSkills.slice(0, 6);
  const skillCoverage = requiredSkills.length
    ? Math.round(((requiredSkills.length - skillGap.length) / requiredSkills.length) * 100)
    : 0;

  const stageRoleSummary = useMemo(() => {
    return (insights.salaryRanges || []).reduce(
      (summary, range) => {
        const stage = getStageLabel(range.role);
        summary[stage] = summary[stage] || [];
        summary[stage].push(range);
        return summary;
      },
      { Entry: [], Mid: [], Senior: [], Leadership: [] }
    );
  }, [insights.salaryRanges]);

  const selectedLocation =
    profile.locationPreference || (salaryData[0]?.location ? salaryData[0].location : "Global");

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-background via-background to-muted/30 p-6 shadow-sm md:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">Last updated: {lastUpdatedDate}</Badge>
              <Badge variant="secondary">Next update {nextUpdateDistance}</Badge>
              <Badge variant="secondary" className="gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {selectedLocation}
              </Badge>
              <Badge variant="outline" className="gap-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                {enhancements.transparency?.label || "Generated from AI"}
              </Badge>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                {profile.industryLabel || insights.industry || "Industry"} insights designed for action.
              </h1>
              <p className="max-w-3xl text-sm text-muted-foreground md:text-base">
                Focused on your current profile, this view combines market data, skill gaps, role comparisons, and next-step guidance so you can act with more confidence.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Card className="border-border/60 bg-background/70 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Confidence</CardTitle>
                  <Sparkles className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{enhancements.confidenceScore || 0}%</div>
                  <Progress value={enhancements.confidenceScore || 0} className="mt-2" />
                  <p className="mt-2 text-xs text-muted-foreground">
                    {confidenceDelta >= 0 ? "+" : ""}{confidenceDelta}% vs previous snapshot
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border/60 bg-background/70 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Growth trend</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{normalizeNumber(insights.growthRate).toFixed(1)}%</div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {enhancements.trendDirection || "Stable growth"}
                  </p>
                  <Progress value={Math.min(100, normalizeNumber(insights.growthRate) * 10)} className="mt-2" />
                </CardContent>
              </Card>

              <Card className="border-border/60 bg-background/70 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Skill coverage</CardTitle>
                  <Brain className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{skillCoverage}%</div>
                  <Progress value={skillCoverage} className="mt-2" />
                  <p className="mt-2 text-xs text-muted-foreground">
                    {skillGap.length ? `${skillGap.length} priority gaps to close` : "Your profile is well aligned"}
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border/60 bg-background/70 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Market outlook</CardTitle>
                  <OutlookIcon className={`h-4 w-4 ${outlookColor}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold capitalize">{outlookLabel}</div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {insights.demandLevel} demand in the current market snapshot
                  </p>
                  <div
                    className={`mt-3 h-2 w-full rounded-full ${getDemandLevelColor(
                      insights.demandLevel
                    )}`}
                  />
                </CardContent>
              </Card>
            </div>
          </div>

          <Card className="border-border/60 bg-background/70 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <ShieldCheck className="h-5 w-5 text-primary" />
                Source transparency
              </CardTitle>
              <CardDescription>
                Know where the insight came from and how reliable it is.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Confidence</span>
                  <span className="font-medium">{enhancements.confidenceScore || 0}%</span>
                </div>
                <Progress value={enhancements.confidenceScore || 0} className="h-2" />
              </div>

              <div className="rounded-2xl border border-dashed border-border/60 bg-muted/20 p-4 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">{enhancements.transparency?.label}</p>
                <p className="mt-1">This view uses your onboarding profile, saved industry data, and current market heuristics.</p>
              </div>

              <div className="space-y-2 text-sm">
                <p className="font-medium text-foreground">Profile signals used</p>
                <div className="flex flex-wrap gap-2">
                  {profile.careerGoal ? <Badge variant="outline">{profile.careerGoal}</Badge> : null}
                  {profile.seniorityLevel ? <Badge variant="outline">{profile.seniorityLevel}</Badge> : null}
                  {profile.workMode ? <Badge variant="outline">{profile.workMode}</Badge> : null}
                  {profile.locationPreference ? <Badge variant="outline">{profile.locationPreference}</Badge> : null}
                  {!!profile.skills?.length ? <Badge variant="outline">{profile.skills.length} skills</Badge> : null}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 md:w-fit">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="skills">Skill Gap</TabsTrigger>
          <TabsTrigger value="roles">Roles</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <Card className="border-border/60 bg-background/70 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <BadgeAlert className="h-5 w-5 text-primary" />
                  Alerts and actions
                </CardTitle>
                <CardDescription>
                  What matters most right now in this market.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {(enhancements.alerts || []).length ? (
                    enhancements.alerts.map((alert) => (
                      <div key={alert} className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-3 text-sm">
                        <BadgeAlert className="mt-0.5 h-4 w-4 text-amber-500" />
                        <span>{alert}</span>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-muted-foreground">
                      No major alerts. Your current target market looks steady.
                    </div>
                  )}
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  {actionPlan.slice(0, 3).map((item, index) => (
                    <div key={item} className="rounded-2xl border border-border/60 bg-muted/20 p-4">
                      <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                        {index + 1}
                      </div>
                      <p className="text-sm leading-6">{item}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-background/70 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <GitCompareArrows className="h-5 w-5 text-primary" />
                  Comparison mode
                </CardTitle>
                <CardDescription>
                  Compare role stages to understand where salary jumps happen.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {comparisonMode ? (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-border/60 bg-muted/20 p-4">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">Current</p>
                        <p className="mt-1 font-semibold">{comparisonMode.current.cluster}</p>
                        <p className="text-2xl font-bold">{formatSalary(comparisonMode.current.medianSalary)}</p>
                        <p className="text-xs text-muted-foreground">{comparisonMode.current.topRole}</p>
                      </div>
                      <div className="rounded-2xl border border-border/60 bg-muted/20 p-4">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">Next level</p>
                        <p className="mt-1 font-semibold">{comparisonMode.next.cluster}</p>
                        <p className="text-2xl font-bold">{formatSalary(comparisonMode.next.medianSalary)}</p>
                        <p className="text-xs text-muted-foreground">{comparisonMode.next.topRole}</p>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm">
                      <p className="font-medium text-foreground">
                        Median salary lift: +{comparisonMode.growthBetweenLevels}%
                      </p>
                      <p className="mt-1 text-muted-foreground">
                        Use this gap to decide whether you should optimize for a lateral move or a level jump.
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-border/60 bg-muted/20 p-4 text-sm text-muted-foreground">
                    Not enough role groups yet to compare levels. Add more salary data or refresh later.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="skills" className="space-y-6">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="border-border/60 bg-background/70 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Target className="h-5 w-5 text-primary" />
                  Skill gap analysis
                </CardTitle>
                <CardDescription>
                  Compare the skills you already have with the ones the market wants.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Coverage</span>
                    <span className="font-medium">{enhancements.skillGapCoverage || 0}%</span>
                  </div>
                  <Progress value={enhancements.skillGapCoverage || 0} className="h-2" />
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-medium">Your skills</p>
                  <div className="flex flex-wrap gap-2">
                    {currentSkills.length ? (
                      currentSkills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {skill}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No skills captured yet.</p>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-medium">Priority gaps</p>
                  <div className="flex flex-wrap gap-2">
                    {skillGap.length ? skillGap.map((skill) => (
                      <Badge key={skill} variant="outline">
                        {skill}
                      </Badge>
                    )) : (
                      <p className="text-sm text-muted-foreground">You match the top skills already. Keep deepening them.</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-background/70 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Recommended next moves
                </CardTitle>
                <CardDescription>
                  Turn the skill gap into an action plan.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {actionPlan.map((item, index) => (
                  <div key={item} className="rounded-2xl border border-border/60 bg-muted/20 p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Step {index + 1}
                    </p>
                    <p className="mt-1 text-sm leading-6">{item}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="roles" className="space-y-6">
          <Card className="border-border/60 bg-background/70 shadow-sm">
            <CardHeader>
              <CardTitle>Salary ranges by role</CardTitle>
              <CardDescription>
                Minimum, median, and maximum salary bands with location context.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salaryData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="rounded-lg border bg-background p-3 shadow-md">
                              <p className="font-medium">{label}</p>
                              {payload.map((item) => (
                                <p key={item.name} className="text-sm">
                                  {item.name}: ${item.value}K
                                </p>
                              ))}
                            </div>
                          );
                        }

                        return null;
                      }}
                    />
                    <Bar dataKey="min" fill="#94a3b8" name="Min Salary (K)" />
                    <Bar dataKey="median" fill="#64748b" name="Median Salary (K)" />
                    <Bar dataKey="max" fill="#475569" name="Max Salary (K)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {Object.entries(stageRoleSummary).map(([stage, roles]) => {
              if (!roles.length) return null;

              const medianSalary = Math.round(
                roles.reduce((total, role) => total + normalizeNumber(role.median), 0) / roles.length
              );

              return (
                <Card key={stage} className="border-border/60 bg-background/70 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg">{stage}</CardTitle>
                    <CardDescription>{roles.length} roles in this cluster</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-2xl font-bold">{formatSalary(medianSalary)}</div>
                    <p className="text-sm text-muted-foreground">Top role: {roles[0]?.role}</p>
                    <div className="flex flex-wrap gap-2">
                      {roles.slice(0, 2).map((role) => (
                        <Badge key={role.role} variant="outline">
                          {role.role}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <Card className="border-border/60 bg-background/70 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Clock3 className="h-5 w-5 text-primary" />
                  Snapshot history
                </CardTitle>
                <CardDescription>
                  Saved insight snapshots help you see how the market changes over time.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {snapshotHistory.length ? (
                  snapshotHistory.map((snapshot, index) => (
                    <div key={snapshot.id} className="rounded-2xl border border-border/60 bg-muted/20 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium">Snapshot {index + 1}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(snapshot.updatedAt), { addSuffix: true })}
                          </p>
                        </div>
                        {index === 0 ? <Badge>Latest</Badge> : null}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        <Badge variant="outline">Confidence {snapshot.confidenceScore}%</Badge>
                        <Badge variant="outline">Growth {snapshot.growthRate.toFixed(1)}%</Badge>
                        <Badge variant="outline">Coverage {snapshot.skillGapCoverage}%</Badge>
                        <Badge variant="outline">{snapshot.marketOutlook}</Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-border/60 bg-muted/20 p-6 text-sm text-muted-foreground">
                    No prior snapshots yet. Your next visit will save one automatically.
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-background/70 shadow-sm">
              <CardHeader>
                <CardTitle>Trend comparison</CardTitle>
                <CardDescription>
                  Compare the latest snapshot against the previous one.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {previousSnapshot ? (
                  <>
                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="rounded-2xl border border-border/60 bg-muted/20 p-4">
                        <p className="text-xs text-muted-foreground">Confidence change</p>
                        <p className="mt-1 text-2xl font-bold">
                          {confidenceDelta >= 0 ? "+" : ""}{confidenceDelta}%
                        </p>
                      </div>
                      <div className="rounded-2xl border border-border/60 bg-muted/20 p-4">
                        <p className="text-xs text-muted-foreground">Growth change</p>
                        <p className="mt-1 text-2xl font-bold">
                          {growthDelta >= 0 ? "+" : ""}{growthDelta.toFixed(1)}%
                        </p>
                      </div>
                      <div className="rounded-2xl border border-border/60 bg-muted/20 p-4">
                        <p className="text-xs text-muted-foreground">Coverage change</p>
                        <p className="mt-1 text-2xl font-bold">
                          {enhancements.skillGapCoverage - previousSnapshot.skillGapCoverage >= 0 ? "+" : ""}
                          {enhancements.skillGapCoverage - previousSnapshot.skillGapCoverage}%
                        </p>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-dashed border-border/60 bg-muted/20 p-4 text-sm text-muted-foreground">
                      Use these changes to see whether the market is improving for your profile or if your positioning needs to shift.
                    </div>
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-border/60 bg-muted/20 p-6 text-sm text-muted-foreground">
                    There is not enough saved history yet to compare trends. Check back after a future refresh.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}