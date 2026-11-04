import { api } from "@/app/_config/axios"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export interface IDocument {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  // Not sent by the API yet; the documents page falls back to dummy text.
  preview?: string
}

export const useGetDocuments = () => {
  return useQuery({
    queryKey: ["documents"],
    queryFn: async () => {
      const response = await api.get<IDocument[]>("/documents")
      return response.data
    }
  })
}

export const useCreateDocument = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: { name: string }) => {
      const response = await api.post<IDocument>("/documents", payload)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"], exact: true })
    }
  })
}
