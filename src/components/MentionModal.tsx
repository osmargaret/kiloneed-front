import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Check, Send, Users, AtSign, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { needsStore, USER_CONNECTIONS } from "@/services/needsStore";
import { Need } from "@/types/need";

interface MentionModalProps {
  need: Need;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

interface PeerConnection {
  name: string;
  avatar: string;
  avatarUrl?: string;
  role: string;
  mutual: number;
}

const connectionsList: PeerConnection[] = [
  {
    name: "Adaeze Okafor",
    avatar: "AO",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    role: "Electronics Importer & Supplier",
    mutual: 12,
  },
  {
    name: "Emeka Nwosu",
    avatar: "EN",
    avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    role: "Network & Hardware Retailer",
    mutual: 15,
  },
  {
    name: "Halima Sani",
    avatar: "HS",
    avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    role: "Smart Displays & Commercial TV",
    mutual: 9,
  },
  {
    name: "Tunde Bakare",
    avatar: "TB",
    avatarUrl: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
    role: "Server Hardware & Data Tech",
    mutual: 7,
  },
  {
    name: "Sarah Chen",
    avatar: "SC",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    role: "Electronics Engineer & Drone Tech",
    mutual: 18,
  },
  {
    name: "Bola Tinubu Jr",
    avatar: "BT",
    avatarUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    role: "Wholesale Distributor",
    mutual: 20,
  },
  {
    name: "Kemi Adeosun",
    avatar: "KA",
    avatarUrl: "https://images.unsplash.com/photo-1548142813-c348350df52b?w=150&auto=format&fit=crop&q=80",
    role: "AV & Cable Importer",
    mutual: 14,
  },
  {
    name: "David Okonkwo",
    avatar: "DO",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    role: "Power & Backup Systems",
    mutual: 8,
  },
];

export const MentionModal: React.FC<MentionModalProps> = ({
  need,
  open,
  onOpenChange,
  onSuccess,
}) => {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredConnections = connectionsList.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.role.toLowerCase().includes(search.toLowerCase())
  );

  const toggleSelect = (name: string) => {
    setSelected((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const handleSendMentions = () => {
    if (selected.length === 0) {
      toast.error("Please select at least one connection to mention.");
      return;
    }

    setIsSubmitting(true);
    needsStore.mentionPeers(need.id, selected, need.text);
    setIsSubmitting(false);

    toast.success(
      `Mentioned ${selected.length} peer${
        selected.length > 1 ? "s" : ""
      }! Notification sent automatically.`
    );
    setSelected([]);
    setSearch("");
    onOpenChange(false);
    onSuccess?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-md p-0 overflow-hidden rounded-2xl border-border bg-card">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-border bg-muted/30">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg gradient-blue flex items-center justify-center text-primary-foreground shadow-xs">
                <AtSign className="h-4 w-4" />
              </div>
              <DialogTitle className="text-base font-bold text-foreground">
                Mention Someone to Attend
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Know someone who can fulfill this need? Type to search and select one or more connections. They will immediately receive a notification.
            </DialogDescription>
          </DialogHeader>

          {/* Need preview chip */}
          <div className="mt-3 p-2.5 rounded-xl bg-background/80 border border-border/80 text-xs text-muted-foreground flex items-center gap-2">
            <span className="font-semibold text-foreground shrink-0">Need:</span>
            <span className="truncate text-foreground/90 font-medium">
              "{need.title || need.text}"
            </span>
          </div>

          {/* Search Input */}
          <div className="relative mt-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Type to filter connections list..."
              className="pl-9 h-9 text-xs rounded-xl bg-background border-border"
            />
          </div>
        </div>

        {/* Selected preview chips */}
        {selected.length > 0 && (
          <div className="px-4 py-2 border-b border-border bg-primary/5 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <span className="text-[11px] font-semibold text-primary shrink-0">
              Selected ({selected.length}):
            </span>
            {selected.map((name) => (
              <span
                key={name}
                onClick={() => toggleSelect(name)}
                className="cursor-pointer inline-flex items-center gap-1 bg-primary/10 text-primary text-[10px] font-medium px-2 py-0.5 rounded-full hover:bg-destructive/10 hover:text-destructive transition-colors shrink-0"
              >
                {name} ×
              </span>
            ))}
          </div>
        )}

        {/* Connections List */}
        <div className="max-h-64 overflow-y-auto p-2 sm:p-3 space-y-1 divide-y divide-border/30">
          {filteredConnections.length === 0 ? (
            <div className="text-center py-8 text-xs text-muted-foreground">
              <Users className="h-8 w-8 mx-auto text-muted-foreground/40 mb-1" />
              No matching connections found
            </div>
          ) : (
            filteredConnections.map((conn) => {
              const isSelected = selected.includes(conn.name);
              return (
                <div
                  key={conn.name}
                  onClick={() => toggleSelect(conn.name)}
                  className={`flex items-center gap-3 p-2 rounded-xl cursor-pointer transition-all ${
                    isSelected
                      ? "bg-primary/10 border border-primary/30"
                      : "hover:bg-muted/50"
                  }`}
                >
                  <Avatar className="h-9 w-9 shrink-0 ring-1 ring-border">
                    <AvatarImage src={conn.avatarUrl} alt={conn.name} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                      {conn.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">
                      {conn.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {conn.role}
                    </p>
                    <p className="text-[10px] text-muted-foreground/70">
                      {conn.mutual} mutual connections
                    </p>
                  </div>
                  <div
                    className={`h-5 w-5 rounded-md flex items-center justify-center transition-colors shrink-0 ${
                      isSelected
                        ? "gradient-blue text-primary-foreground shadow-xs"
                        : "border border-border text-transparent"
                    }`}
                  >
                    <Check className="h-3 w-3 stroke-[3]" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-3 sm:p-4 border-t border-border flex items-center justify-between gap-2 bg-muted/20">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="text-xs rounded-xl"
          >
            Cancel
          </Button>

          <Button
            size="sm"
            onClick={handleSendMentions}
            disabled={selected.length === 0 || isSubmitting}
            className="gradient-blue text-primary-foreground rounded-xl text-xs font-bold gap-1.5 shadow-glow"
          >
            <Send className="h-3.5 w-3.5" />
            Mention {selected.length > 0 ? `(${selected.length})` : ""} & Notify
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
