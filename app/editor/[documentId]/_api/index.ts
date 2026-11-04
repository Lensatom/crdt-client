import { api } from "@/app/_config/axios"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { IDocument } from "../../_api"

export const useGetDocumentById = ({ id }: { id: string }) => {
  const documents = useQuery({
    queryKey: ["documents", id],
    queryFn: async () => {
      const response = await api.get<IDocument>(`/documents/${id}`)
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

export const useUpdateDocument = ({ id }: { id: string }) => {
  const queryClient = useQueryClient()

  return useMutation({
    // Run saves for the same notebook one after another, so a slow
    // request can't finish last and overwrite a newer name.
    scope: { id: `update-document-${id}` },
    mutationFn: async (payload: { name: string }) => {
      const response = await api.patch<IDocument>(`/documents/${id}`, payload)
      return response.data
    },
    // Show the new name straight away, and roll back if the request fails.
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
