import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Client,
  ClientInformation,
  ClientName,
  ClientNameWithStatus,
  ClientUpload,
} from "@/interfaces/client.interface";
import { DefaultResponse } from "@/interfaces";

import { useMemo } from "react";
import { catchError, spAPI } from "@/providers/api";
import { useAuth } from "@/providers/auth.provider";

export const useClients = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["clients", user?.ID],
    queryFn: async () => {
      const response = await spAPI.get<Client[]>("clients");
      return response.data;
    },
    staleTime: 1000 * 60 * 10,
    enabled: !!user
  });
};
export const useClientNames = (pool_only?: boolean) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["clients", user?.ID, "name-only", { pool_only }],
    queryFn: async () => {
      const response = await spAPI.get<ClientName[]>("clients", {
        params: {
          name_only: true,
          pool_only: pool_only ?? false
        }
      });
      return response.data;
    },
    staleTime: 1000 * 60 * 10,
    enabled: !!user
  });
};

export const useAEClients = (ae?: number) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["clients", user?.ID, `ae: ${ae}`],
    queryFn: async () => {
      const response = await spAPI.get<ClientNameWithStatus[]>("clients", {
        params: {
          ae: ae
        }
      });
      return response.data;
    },
    staleTime: 1000 * 60 * 10,
    enabled: !!user && !!ae
  });
};

export const getClientDetails = async (id: number | null) => {
  const response = await spAPI.get<ClientInformation>(`clients?id=${id}`);
  return response.data;
}
export const useClient = (id: number | null) => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["clients", user?.ID, id],
    queryFn: async () => getClientDetails(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 10,
  });
};

export const useCreateClient = <TData = unknown>() => {
  const { user } = useAuth()
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: TData) => {
      const formdata = new FormData();
      formdata.append("data", JSON.stringify(data));

      const response = await spAPI.post(`clients?type=insert`, formdata);

      return response.data;
    },
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ["clients", user?.ID] });
    },
    onError: catchError,
  });
};

export const useBatchInsertClients = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ClientUpload[]) => {
      const formdata = new FormData();
      formdata.append("data", JSON.stringify(data.map(item => ({ ...item, account_executive: JSON.parse(item.account_executive as string), mediums: JSON.parse(item.mediums) }))));
      const response = await spAPI.post(`clients?type=batch`, formdata);

      return response.data;
    },
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ["clients"] });
    },
    onError: catchError,
  });
};

export const useUpdateContactPerson = <TData = unknown>(ID: string | null) => {
  const { user } = useAuth();

  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: TData) => {
      if (!user) {
        throw new Error("User not found");
      }
      const formdata = new FormData();
      formdata.append("data", JSON.stringify(data));

      const response = await spAPI.put<DefaultResponse>(`clients`, {
        data: JSON.stringify(data),
        action: "update-contact",
        id: ID,
        logger: user.ID,
      });

      return response.data;
    },
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ["clients"] });
      queryClient.refetchQueries({ queryKey: ["clients", ID] });
      queryClient.refetchQueries({ queryKey: ["reports", "client", ID] });
    },
    onError: catchError,
  });
};
export const useUpdateClient = <TData = unknown>(ID: string | null) => {
  const { user } = useAuth();

  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: TData) => {
      if (!user) {
        throw new Error("User not found");
      }
      const formdata = new FormData();
      formdata.append("data", JSON.stringify(data));

      const response = await spAPI.put<DefaultResponse>(`clients`, {
        data: JSON.stringify(data),
        action: "update",
        id: ID,
        logger: user.ID,
      });

      return response.data;
    },
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ["clients"] });
      queryClient.refetchQueries({ queryKey: ["clients", ID] });
      queryClient.refetchQueries({ queryKey: ["reports", "client", ID] });
    },
    onError: catchError,
  });
};


export const useTransferClient = <TData = unknown>() => {
  const { user } = useAuth();

  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: TData) => {
      if (!user) {
        throw new Error("User not found");
      }
      const formdata = new FormData();
      formdata.append("data", JSON.stringify(data));

      const response = await spAPI.put<DefaultResponse>(`clients`, {
        data: JSON.stringify(data),
        action: "transfer",
        logger: user.ID,
      });

      return response.data;
    },
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ["clients"] });
      queryClient.refetchQueries({ queryKey: ["clients", user?.ID] });
    },
    onError: catchError,
  });
};

export const useUpdateClientStatus = () => {
  const { user } = useAuth();

  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ status, ID, transaction }: { status: string; ID: string; transaction: string; }) => {
      if (!user) {
        throw new Error("User not found.");
      }
      const response = await spAPI.put<DefaultResponse>("clients", {
        status: status,
        transaction: transaction,
        action: "status",
        id: ID,
        logger: user.ID,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ["clients"] });
    },
    onError: catchError,
  });
};

export const useUpdateClientTag = () => {
  const { user } = useAuth();

  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ID, tag }: { ID: number; tag?: string }) => {
      if (!user) {
        throw new Error("User not found.");
      }
      const response = await spAPI.put<DefaultResponse>("clients", {
        tag: tag ?? 0,
        action: "tag",
        id: ID,
        logger: user.ID,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ["clients"] });
    },
    onError: catchError,
  });
};

export const useDeleteClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ID }: { ID: number }) => {
      const response = await spAPI.delete<DefaultResponse>("clients", {
        params: {
          id: ID,
        },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ["clients"] });
    },
    onError: catchError,
  });
};

export const useAccess = (permission: string) => {
  const { user } = useAuth();
  const access = useMemo(() => {
    if (!user) return false;

    return Boolean(user.role.permissions.find(perm => perm === permission))
  }, [permission, user]);

  return { access };
};
