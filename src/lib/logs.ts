import { DefaultResponse } from "@/interfaces";
import { spAPI as api, catchError } from "@/providers/api";

export interface LogData {
  action: string;
  module: string;
  logger: string;
}
export interface LogTemplate {
  ID: number;
  action: string;
}
export interface HistoryLog {
  ID: number;
  row_id: number;
  action: string;
  module: string;
  author: string;
  date: string;
}

export interface SystemLog {
  date: string;
  logs: HistoryLog[];
}
export async function getLogTemplate(
  ID: number,
): Promise<LogTemplate | undefined> {
  try {
    const response = await api.get<LogTemplate>(`logs?t_id=${ID}`);
    if (response) {
      return response.data;
    }
  } catch (error) {
    catchError(error);
  }
}

export async function getModuleLogs(
  module: string,
  IDs: number[],
  modules: string[],
) {
  try {
    if (IDs.length === 0 || modules.length === 0) return [];

    const response = await api.get(
      `logs?module=${module}&ids=${JSON.stringify(
        IDs,
      )}&modules=${JSON.stringify(modules)}`,
    );
    return response.data;
  } catch (error) {
    catchError(error);
  }
}

export async function insertLog(
  data: LogData,
): Promise<DefaultResponse | undefined> {
  try {
    const formdata = new FormData();
    formdata.append("data", JSON.stringify(data));

    const response = await api.post<DefaultResponse>("logs", formdata);
    if (response) {
      return response.data;
    }
  } catch (error) {
    catchError(error);
  }
}

export async function setAction(
  ID: number,
  ...params: string[]
): Promise<string> {
  // Get the template asynchronously
  const template = await getLogTemplate(ID);

  if (!template) return "error";
  // Regular expression to match placeholders in the template
  const regex = /\{[^}]+\}/g;

  // Check if the template contains placeholders
  let paramIndex = 0;
  const action = template.action.replace(regex, () => {
    // Replace each placeholder with the corresponding value from params
    const replacement = params[paramIndex];
    paramIndex++;
    return replacement !== undefined ? replacement : ""; // Provide a default if params run out
  });

  return action;
}

export async function logActivity(
  ID: number,
  module: string,
  recordID?: number | string,
  ...params: string[]
) {
  try {
    const currentUser = localStorage.getItem("currentUser");
    if (currentUser) {
      const logger = JSON.parse(currentUser);
      const action = await setAction(ID, ...params);

      if (action === "error") {
        return {
          acknowledged: false,
          error:
            "An error occured on logging activity. Please send a ticket to the IT.",
        };
      }
      const data = {
        action: action,
        module: module,
        logger: logger.ID,
        record_id: recordID,
      };
      const response = await insertLog(data);
      return response;
    }
  } catch (e) {
    catchError(e);
  }
}
