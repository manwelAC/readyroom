export type ScrimSlot = {
  id: string;
  scheduledAt: string;
  category: string;
  ruleset: string;
  details: string;
  status: string;
};

export type ScrimPostData = {
  id: string;
  caption: string | null;
  author: {
    id: string;
    username: string;
    avatarUrl: string | null;
  };
  teams: {
    id: string;
    name: string;
    clan: string | null;
    server: string;
    location: string | null;
    contactUrl: string | null;
    slots: ScrimSlot[];
  }[];
};
