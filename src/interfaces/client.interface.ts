import { DefaultResponse, List, Access } from ".";

export interface ClientTypes {
  data: Client[] | null;
  options: ClientOptions[] | null;
  access: Access;
  clientOptions: ClientOptions[][];
  setReload: React.Dispatch<React.SetStateAction<number>>;
  getClients: (id: number | null) => Promise<ClientType | false>;
  getClientsByUser: (id: number) => Promise<UserClients[] | false>;
  getClientOptions: () => Promise<ClientOptions[] | false>;
  insertClient: (data: ClientForm) => Promise<DefaultResponse | false>;
  updateClient: (
    data: ClientForm,
    ID: string,
  ) => Promise<DefaultResponse | false>;
  updateClientStatus: (
    status: List,
    ID: string,
  ) => Promise<DefaultResponse | false>;
  insertBatchClients: (
    data: ClientUpload[],
  ) => Promise<DefaultResponse | false>;
  deleteClient: (ID: number) => Promise<DefaultResponse | undefined>;
}
export type ClientType = Client[] | ClientWithContact | ClientWithContact[];

export interface ClientMedium {
  cm_id: number;
  client_id: number;
  medium_id: number;
  name: string;
}

export interface Medium {
  ID: number;
  code: string | null;
  name: string;
}

export interface TempClientInformation {
  client_id: 2981;
  name: "AIA Philippines";
  is_parent: 0;
  parent_name: null;
  parent_id: null;
  industry: 17;
  brand: "AIA ";
  company_id: 5;
  company: "United Neon Advertising, Inc.";
  sales_unit_id: 24;
  sales_unit: "SU 1";
  account_image: "JANESS.png";
  status: 44;
  tags: null;
  address: "";
  type: 42;
  created_at: "2026-05-17 22:46:46";
  industry_name: "OTHERS";
  type_name: "DIRECT";
  source_name: "---";
  status_name: "HOT";
  mediums: [
    {
      cm_id: 7662;
      client_id: 2981;
      medium_id: 1;
      name: "Billboard";
    },
    {
      cm_id: 7663;
      client_id: 2981;
      medium_id: 2;
      name: "LED / Gantry";
    },
    {
      cm_id: 7664;
      client_id: 2981;
      medium_id: 4;
      name: "3D LED Billboard";
    },
  ];
  contact_persons: [
    {
      ID: 2966;
      name: "Annika Bengzon";
      designation: "Media Executive";
      contact_number: "09285048021";
      email_address: "annika-fa.bengzon@aia.com";
      birthday: null;
      is_primary: 1;
      source: 52;
      client_id: 2981;
    },
  ];
  account_executives: [
    {
      client_account_id: 3090;
      account_id: 77;
      account_executive: "Janess Claire Cruz";
      alias: "JTC";
      sales_unit: "SU 1";
      sales_unit_id: 24;
    },
  ];
}

export interface ContactPerson {
  ID: number;
  name: string;
  designation: string;
  contact_number: string | null;
  email_address: string | null;
  birthday: string | null;
  is_primary: boolean;
  source: number | null;
  client_id: number;
}

export interface ClientInformation {
  client_id: number;
  name: string;
  is_parent: boolean;
  parent_id?: number;
  parent_name?: string;
  industry: number;
  brand: string;
  company_id: number;
  company: string;
  sales_unit_id: number;
  sales_unit: string;
  tags: number | null;
  client_account_id: number;
  contact_persons: ContactPerson[];
  contact_id: number;
  contact_person: string;
  designation: string;
  contact_number: string;
  email_address: string;
  address: string;
  type: number;
  source: number;
  status: number;
  created_at: string;
  industry_name: string;
  type_name: string;
  source_name: string;
  status_name: string;
  mediums: ClientMedium[];
  account_executives: Account[];
}

export interface ClientName {
  ID: number;
  name: string;
  is_parent: boolean;
  tags?: number;
  parent_id?: string;
  parent_name?: string;
}
export interface ClientNameWithStatus {
  ID: number;
  name: string;
  brand: string;
  status: number;
  status_name: string;
  tags?: number;
}
export interface Client {
  client_id: number;
  name: string;
  is_parent: boolean;
  parent_id?: number;
  parent_name?: string;
  industry: number | null;
  industry_name: string | null;
  brand: string | null;
  company_id: number;
  company: string;
  sales_unit_id: number;
  sales_unit: string;
  tags: number | null;
  account_id: number;
  account_executive: string;
  account_code: string;
  account_image: string;
  account_su_id: number;
  account_su: string;
  status: number;
  status_name: string;
  mediums: ClientMedium[];
  created_at: string;
  last_submitted_on: number;
}

export type Account = {
  client_account_id: number;
  account_id: number;
  account_executive: string;
  account_image: string;
  alias: string;
  sales_unit_id: number;
  sales_unit: string;
};
export type ClientTable = Omit<Client, "account_id" | "account_executive"> & {
  account_executives: Account[];
  children?: ClientTable[];
};
export interface ClientWithContact extends Client {
  [x: string]: string | number | null | undefined | boolean | ClientMedium[];
  contact_id: number;
  contact_person: string | null;
  designation: string | null;
  contact_number: string | null;
  email_address: string | null;
  address: string | null;
  type: number;
  source: number;
  type_name: string;
  source_name: string;
}

export interface ClientForm {
  name: string;
  industry: number | string;
  brand: string;
  company: number | string;
  sales_unit: number | string;
  account_executive: List[] | Account[];
  status: number | string;
  mediums: List[] | string[];
  contact_person: string;
  designation: string;
  contact_number: string;
  email_address: string;
  address: string;
  type: number | string;
  source: number | string;
  initial_transaction?: string;
  is_parent: boolean;
  parent_name?: string;
}
export interface ClientContact {
  name: string;
  designation: string;
  contact_number: string;
  email_address: string;
  source: string;
  birthday: string;
  is_primary: boolean;
}
export interface ClientTagForm {
  name: string;
  industry: number | null;
  brand: string;
  company: string;
  sales_unit: string;
  account_executive: List[] | string[];
  status: number | null;
  mediums: List[] | string[];
  contact_persons: ClientContact[];
  address: string;
  type: number | null;
  initial_transaction: string;
  is_parent: boolean;
  parent_name?: string;
  source: "pool" | "new";
  source_id: number | null;
}
export interface ClientUpload {
  client: string;
  brand: string;
  industry: number | string;
  account_executive: number | string;
  company: number | string;
  sales_unit: number | string;
  status: number | string;
  source: number | string;
  mediums: string;
  type: number | string;
  contact_person: string;
  designation: string;
  contact_number: string;
  email_address: string;
  address: string;
}

export interface ClientOptions {
  [key: string]: string | number;
  misc_id: number;
  name: string;
  category: "status" | "type" | "industry" | "source" | "ALL";
  status: number;
}

export interface UserClients {
  client_id: number;
  name: string;
  status: string;
  has_report: string;
}
