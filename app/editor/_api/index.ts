import { api, ApiResponse } from "@/app/_config/axios"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export interface IDocument {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  lastVisitedAt: string | null
  preview: string | null
  isPreviewStale: boolean
}

export const useGetDocuments = () => {
  return useQuery({
    queryKey: ["documents"],
    queryFn: async () => {
      const response = await api.get<ApiResponse<IDocument[]>>("/documents")
      return response.data.data
    },
    refetchOnMount: "always"
  })
}

export const useCreateDocument = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: { name: string }) => {
      const response = await api.post<ApiResponse<IDocument>>("/documents", payload)
      return response.data.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"], exact: true })
    }
  })
}
