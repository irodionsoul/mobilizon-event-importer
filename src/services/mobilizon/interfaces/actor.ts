export interface IActor {
  id: string;
  avatar: {
    uuid: string;
    url: string;
  };
  type: string;
  preferredUsername: string;
  name: string;
  domain: string;
  summary: string;
  url: string;
}
