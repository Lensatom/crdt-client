import { api, ApiResponse } from "@/app/_config/axios"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { IDocument } from "../../_api"

export const useGetDocumentById = ({ id }: { id: string }) => {
  const documents = useQuery({
    queryKey: ["documents", id],
    queryFn: async () => {
      const response = await api.get<ApiResponse<IDocument>>(`/documents/${id}`)
      return response.data.data
    }
  })
  return documents
}

export interface IDocumentNode {
  id: string
  documentId: string
  orderKey: string
  content: string
}

export const useGetDocumentNodes = ({ id }: { id: string }) => {
  const documents = useQuery({
    queryKey: ["documents", id, "nodes"],
    queryFn: async () => {
      const response = await api.get<ApiResponse<IDocumentNode[]>>(`/operations/${id}`)
      return response.data.data
    },
    refetchOnMount: "always"
  })
  return documents
}

export const useUpdateDocument = ({ id }: { id: string }) => {
  const queryClient = useQueryClient()

  return useMutation({
    scope: { id: `update-document-${id}` },
    mutationFn: async (payload: { name: string }) => {
      const response = await api.patch<ApiResponse<IDocument>>(`/documents/${id}`, payload)
      return response.data.data
    },
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: ["documents", id], exact: true })
      const previous = queryClient.getQueryData<IDocument>(["documents", id])
      if (previous) {
        queryClient.setQueryData<IDocument>(["documents", id], { ...previous, ...payload })
      }
      return { previous }
    },
    onError: (_error, _payload, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["documents", id], context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["documents", id], exact: true })
      queryClient.invalidateQueries({ queryKey: ["documents"], exact: true })
    }
  })
}

export interface IBugReportPayload {
  documentId: string
  whatHappened: string
  email?: string
  pageUrl: string
}

export const useReportBug = () => {
  return useMutation({
    mutationFn: async (payload: IBugReportPayload) => {
      const response = await api.post<ApiResponse<unknown>>("/bug-reports", payload)
      return response.data.data
    }
  })
}
