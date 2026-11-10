import { useState, useEffect, useRef, useCallback } from "react";
import { MobileLayout } from "@/components/MobileLayout";
import { CreatePost } from "@/components/CreatePost";
import { FeedPost } from "@/components/FeedPost";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Search,
  MapPin,
  Sparkles,
  ArrowDown,
  ArrowUp,
  RefreshCw,
  Loader2,
  X,
  SlidersHorizontal,
  ChevronDown,
  Globe,
  Users,
  UserCheck,
  AlertCircle,
  FileText,
  Tag,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { Need } from "@/types/need";
import {
  needsStore,
  USER_GEOFENCE_RADIUS_KM,
  USER_CURRENT_LOCATION,
} from "@/services/needsStore";

const CATEGORY_OPTIONS = [
  { value: "all", label: "All Categories", icon: "🌐" },
  { value: "Electronics", label: "Electronics", icon: "💻" },
  { value: "Services", label: "Services", icon: "🔧" },
  { value: "Automobiles", label: "Automobiles", icon: "🚗" },
  { value: "Housing & Real Estates", label: "Housing & Real Estates", icon: "🏠" },
  { value: "Jobs", label: "Jobs", icon: "💼" },
  { value: "Fashion & Clothing", label: "Fashion & Clothing", icon: "👗" },
  { value: "Food & Beverages", label: "Food & Beverages", icon: "🍔" },
  { value: "Education", label: "Education", icon: "📚" },
  { value: "Health & Medical", label: "Health & Medical", icon: "🏥" },
  { value: "Events", label: "Events", icon: "🎉" },
];

const TYPE_OPTIONS = [
  { value: "all", label: "All Types", icon: Sparkles },
  { value: "public", label: "Public", icon: Globe },
  { value: "connections", label: "Connections", icon: Users },
  { value: "groups", label: "Groups", icon: UserCheck },
  { value: "urgent", label: "Urgent", icon: AlertCircle },
  { value: "media", label: "With Media", icon: FileText },
];

const DISTANCE_OPTIONS = [
  { value: 5, label: "5 km" },
  { value: 10, label: "10 km" },
  { value: 25, label: "25 km" },
  { value: 50, label: "50 km (Geofence)" },
  { value: 100, label: "100 km" },
  { value: 9999, label: "Any Distance" },
];

type FilterTab = "all" | "category" | "type" | "distance";

export const Feed = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedDistance, setSelectedDistance] = useState<number>(50);
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState<FilterTab>("all");

  const [page, setPage] = useState(1);
  const [pageSize] = useState(4); // Load 4 items per batch for smooth infinite scrolling
  const [displayedNeeds, setDisplayedNeeds] = useState<Need[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const feedBottomRef = useRef<HTMLDivElement>(null);
  const observerTargetRef = useRef<HTMLDivElement>(null);

  const activeFiltersCount =
    (selectedCategory !== "all" ? 1 : 0) +
    (selectedType !== "all" ? 1 : 0) +
    (selectedDistance !== 50 ? 1 : 0);

  // Load needs from store based on current criteria
  const loadNeeds = useCallback(
    (currentPage: number = 1, append: boolean = false) => {
      const result = needsStore.getNeeds({
        searchQuery,
        category: selectedCategory,
        type: selectedType,
        maxDistanceKm: selectedDistance,
        ignoreGeofence: selectedDistance === 9999,
        ignoreIndustry: selectedCategory === "all",
        page: currentPage,
        pageSize,
      });

      if (append) {
        setDisplayedNeeds(result.needs);
      } else {
        setDisplayedNeeds(result.needs);
      }
      setTotalCount(result.totalCount);
      setHasMore(result.hasMore);
    },
    [searchQuery, selectedCategory, selectedType, selectedDistance, pageSize]
  );

  // Initial backend sync on component mount
  useEffect(() => {
    needsStore.syncWithBackend().then(() => {
      loadNeeds(1, false);
    }).catch(() => {});
  }, [loadNeeds]);

  // Reset pagination when search or filters change
  useEffect(() => {
    setPage(1);
    loadNeeds(1, false);
  }, [searchQuery, selectedCategory, selectedType, selectedDistance, loadNeeds]);

  // Infinite Scroll IntersectionObserver
  useEffect(() => {
    const target = observerTargetRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
          setIsLoadingMore(true);
          setTimeout(() => {
            setPage((prevPage) => {
              const nextPage = prevPage + 1;
              loadNeeds(nextPage, true);
              return nextPage;
            });
            setIsLoadingMore(false);
          }, 600); // Realistic network delay simulation
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, loadNeeds]);

  const handleNewPost = (postData: any) => {
    needsStore.addNeed(postData);
    loadNeeds(page, false);
    toast.success("Need posted! Newest needs appear at the bottom of the feed.");
    setTimeout(() => {
      feedBottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 300);
  };

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedType("all");
    setSelectedDistance(50);
    setSearchQuery("");
    toast.success("Filters reset to default");
  };

  const scrollToTop = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const scrollToBottom = () => {
    feedBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const openFilterTab = (tab: FilterTab) => {
    setActiveTab(tab);
    setShowFilters(true);
  };

  return (
    <MobileLayout title="KILONEED">
      <div className="space-y-3 px-3 py-3 max-w-2xl mx-auto w-full pb-20">
        
        {/* ─── Search & Quick Filters Header ─── */}
        <div className="space-y-2">
          {/* Keyword Search Bar */}
          <div className="relative flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search needs by keyword, title, description, or alt..."
                className="pl-10 pr-9 h-10 text-xs sm:text-sm rounded-2xl bg-card border-border shadow-xs"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                setActiveTab("all");
                setShowFilters(!showFilters);
              }}
              className={`h-10 w-10 rounded-2xl shrink-0 relative transition-all ${
                showFilters || activeFiltersCount > 0
                  ? "border-primary text-primary bg-primary/10"
                  : "border-border"
              }`}
              title="Filters: Category, Type & Distance"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {activeFiltersCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )}
            </Button>
          </div>

          {/* Quick Filter Pills Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 min-w-0">
              {/* Distance Quick Pill */}
              <button
                onClick={() => openFilterTab("distance")}
                className={`flex items-center gap-1 h-7.5 px-2.5 rounded-xl border text-[11px] font-medium shrink-0 transition-all ${
                  selectedDistance !== 50
                    ? "bg-primary/10 border-primary text-primary font-semibold"
                    : "bg-card border-border hover:bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                <MapPin className="h-3 w-3 text-primary shrink-0" />
                <span>{selectedDistance === 9999 ? "Any Dist" : `${selectedDistance}km`}</span>
                <ChevronDown className="h-2.5 w-2.5 opacity-60 shrink-0" />
              </button>

              {/* Category Quick Pill */}
              <button
                onClick={() => openFilterTab("category")}
                className={`flex items-center gap-1 h-7.5 px-2.5 rounded-xl border text-[11px] font-medium shrink-0 transition-all ${
                  selectedCategory !== "all"
                    ? "bg-primary/10 border-primary text-primary font-semibold"
                    : "bg-card border-border hover:bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                <Tag className="h-3 w-3 text-primary shrink-0" />
                <span className="truncate max-w-[110px]">
                  {selectedCategory === "all" ? "Category" : selectedCategory}
                </span>
                <ChevronDown className="h-2.5 w-2.5 opacity-60 shrink-0" />
              </button>

              {/* Type Quick Pill */}
              <button
                onClick={() => openFilterTab("type")}
                className={`flex items-center gap-1 h-7.5 px-2.5 rounded-xl border text-[11px] font-medium shrink-0 transition-all ${
                  selectedType !== "all"
                    ? "bg-primary/10 border-primary text-primary font-semibold"
                    : "bg-card border-border hover:bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                <Sparkles className="h-3 w-3 text-primary shrink-0" />
                <span className="truncate max-w-[90px]">
                  {selectedType === "all"
                    ? "Type"
                    : TYPE_OPTIONS.find((t) => t.value === selectedType)?.label}
                </span>
                <ChevronDown className="h-2.5 w-2.5 opacity-60 shrink-0" />
              </button>

              {/* Reset Pill */}
              {activeFiltersCount > 0 && (
                <button
                  onClick={resetFilters}
                  className="flex items-center gap-1 h-7.5 px-2 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-[11px] font-semibold shrink-0 hover:bg-destructive/20 transition-colors"
                  title="Reset all filters"
                >
                  <RotateCcw className="h-2.5 w-2.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Jump to newest button */}
            <button
              onClick={scrollToBottom}
              className="text-primary hover:underline font-semibold flex items-center gap-1 shrink-0 text-[11px] ml-1"
              title="Jump down to newest needs"
            >
              <ArrowDown className="h-3 w-3" />
              <span className="hidden min-[370px]:inline whitespace-nowrap">Jump to newest</span>
              <span className="min-[370px]:hidden whitespace-nowrap">Newest</span>
            </button>
          </div>

          {/* Expandable Filter Sheet / Controls */}
          {showFilters && (
            <div className="p-3.5 rounded-2xl bg-card border border-border shadow-card space-y-4 animate-in fade-in duration-200">
              
              {/* Header inside filter sheet */}
              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-primary" />
                  <span className="text-xs font-bold text-foreground">Filter Needs</span>
                  {activeFiltersCount > 0 && (
                    <Badge variant="secondary" className="text-[10px] h-4.5 px-1.5">
                      {activeFiltersCount} active
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {activeFiltersCount > 0 && (
                    <button
                      onClick={resetFilters}
                      className="text-[11px] text-muted-foreground hover:text-foreground"
                    >
                      Reset
                    </button>
                  )}
                  <button
                    onClick={() => setShowFilters(false)}
                    className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* 1. Category Filter */}
              {(activeTab === "all" || activeTab === "category") && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <Tag className="h-3.5 w-3.5 text-primary" />
                      Filter by Category
                    </label>
                    <span className="text-[10px] text-muted-foreground">
                      {selectedCategory === "all" ? "Showing All" : selectedCategory}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORY_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setSelectedCategory(opt.value)}
                        className={`text-xs px-2.5 py-1.5 rounded-xl border transition-all flex items-center gap-1.5 ${
                          selectedCategory === opt.value
                            ? "gradient-blue text-primary-foreground font-bold border-transparent shadow-xs"
                            : "border-border hover:bg-muted text-foreground"
                        }`}
                      >
                        <span>{opt.icon}</span>
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Type Filter */}
              {(activeTab === "all" || activeTab === "type") && (
                <div className="space-y-1.5 pt-2 border-t border-border">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      Filter by Type / Source
                    </label>
                    <span className="text-[10px] text-muted-foreground">
                      {selectedType === "all"
                        ? "Showing All"
                        : TYPE_OPTIONS.find((t) => t.value === selectedType)?.label}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {TYPE_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.value}
                          onClick={() => setSelectedType(opt.value)}
                          className={`text-xs px-2.5 py-1.5 rounded-xl border transition-all flex items-center gap-1.5 ${
                            selectedType === opt.value
                              ? "gradient-blue text-primary-foreground font-bold border-transparent shadow-xs"
                              : "border-border hover:bg-muted text-foreground"
                          }`}
                        >
                          <Icon className="h-3 w-3" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. Distance Filter */}
              {(activeTab === "all" || activeTab === "distance") && (
                <div className="space-y-1.5 pt-2 border-t border-border">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      Filter by Distance
                    </label>
                    <span className="text-[10px] text-muted-foreground">
                      {selectedDistance === 9999
                        ? "Any Distance"
                        : `Within ${selectedDistance} km of ${USER_CURRENT_LOCATION}`}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                    {DISTANCE_OPTIONS.map((dist) => (
                      <button
                        key={dist.value}
                        onClick={() => setSelectedDistance(dist.value)}
                        className={`text-xs px-2 py-1.5 rounded-xl border text-center transition-all ${
                          selectedDistance === dist.value
                            ? "gradient-blue text-primary-foreground font-bold border-transparent shadow-xs"
                            : "border-border hover:bg-muted text-foreground"
                        }`}
                      >
                        {dist.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Bottom Done button */}
              <div className="pt-2 border-t border-border flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">
                  {totalCount} needs match your criteria
                </span>
                <Button
                  size="sm"
                  onClick={() => setShowFilters(false)}
                  className="gradient-blue text-primary-foreground text-xs font-semibold h-8 rounded-xl px-4"
                >
                  Done
                </Button>
              </div>

            </div>
          )}
        </div>

        {/* ─── 1. Create a New Need Component ─── */}
        <CreatePost onPost={handleNewPost} />

        {/* ─── Sorting & Count Header ─── */}
        <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/80">
            Feed · Oldest to Newest
          </span>
          <span>{totalCount} needs near you</span>
        </div>

        {/* ─── Feed Posts List ─── */}
        <div className="space-y-3">
          {displayedNeeds.length === 0 ? (
            <div className="text-center py-12 px-4 rounded-2xl bg-card border border-border/60">
              <MapPin className="h-10 w-10 mx-auto text-muted-foreground/30 mb-2" />
              <h4 className="text-sm font-semibold text-foreground">No needs found</h4>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                {searchQuery
                  ? `No needs matching "${searchQuery}" with the current filters.`
                  : "No needs found matching your selected category, type, and distance criteria."}
              </p>
              <div className="mt-4 flex justify-center gap-2">
                {searchQuery && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSearchQuery("")}
                    className="text-xs rounded-xl"
                  >
                    Clear Search
                  </Button>
                )}
                {activeFiltersCount > 0 && (
                  <Button
                    size="sm"
                    onClick={resetFilters}
                    className="gradient-blue text-primary-foreground text-xs font-semibold rounded-xl"
                  >
                    Reset All Filters
                  </Button>
                )}
              </div>
            </div>
          ) : (
            displayedNeeds.map((need) => (
              <FeedPost
                key={need.id}
                post={need}
                onUpdate={() => loadNeeds(page, false)}
                onBlock={() => loadNeeds(page, false)}
              />
            ))
          )}
        </div>

        {/* ─── Infinite Scroll Loading Indicator ─── */}
        <div ref={observerTargetRef} className="py-4 flex justify-center">
          {isLoadingMore ? (
            <div className="flex items-center gap-2 text-xs font-semibold text-primary bg-primary/10 px-4 py-2 rounded-2xl">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading more needs from server...</span>
            </div>
          ) : hasMore ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsLoadingMore(true);
                setTimeout(() => {
                  setPage((p) => {
                    const next = p + 1;
                    loadNeeds(next, true);
                    return next;
                  });
                  setIsLoadingMore(false);
                }, 400);
              }}
              className="text-xs rounded-xl gap-1.5 border-border"
            >
              <ChevronDown className="h-3.5 w-3.5" />
              Scroll down or tap to load more ({totalCount - displayedNeeds.length} remaining)
            </Button>
          ) : displayedNeeds.length > 0 ? (
            <div className="text-center text-[11px] text-muted-foreground py-2 flex items-center justify-center gap-1">
              <span>All {totalCount} needs loaded within your 50km geofence</span>
              <button
                onClick={scrollToTop}
                className="text-primary hover:underline font-semibold ml-2 flex items-center gap-0.5"
              >
                <ArrowUp className="h-3 w-3" /> Top
              </button>
            </div>
          ) : null}
        </div>

        {/* Bottom anchor for scrolling */}
        <div ref={feedBottomRef} />
      </div>
    </MobileLayout>
  );
};

export default Feed;
