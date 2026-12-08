export interface Person {
  id: string;
  name: string;
  email: string;
}

export interface Team {
  id: string;
  name: string;
  managers: Person[];
  members: Person[];
}
