import { ConformeCart } from "@/interfaces/requests.interface";

export const defaultValues: ConformeCart = {
  client: null,
  sites: [],
  leds: [],
  add_ons: [],
  notes: "",
  special_term: "",
};

export const steps = [
  {
    id: "client",
    title: "Client Information",
    // validate: undefined,
  },
  {
    id: "campaign",
    title: "Sites and LEDs",
    // validate: validateCampaign,
  },
  {
    id: "details",
    title: "Additional Details",
    // validate: validateDetails,
  },
  {
    id: "review",
    title: "Review",
    // validate: undefined,
  },
] as const;
