import { api } from "@/app/_config/axios"
import { useQuery } from "@tanstack/react-query"

export const useGetDocumentById = ({ id }: { id: string }) => {
  const documents = useQuery({
    queryKey: ["documents", id],
    queryFn: async () => {
      const response = await api.get(`/documents/${id}`)
      return response.data
    }
  })
  return documents
}

export const useGetDocumentNodes = ({ id }: { id: string }) => {
  const documents = useQuery({
    queryKey: ["documents", id, "nodes"],
    queryFn: async () => {
      const response = await api.get(`/document/node/${id}`)
      return response.data
    }
  })
  return documents
}