import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { wishlistApi } from "./api/endpoints";
import { useAuth } from "./auth-context";
import { useCallback } from "react";

export function useWishlist() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: ids = [] } = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => wishlistApi.get(),
    enabled: !!user, // Only fetch when logged in
  });

  const addMutation = useMutation({
    mutationFn: (id: number) => wishlistApi.add(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["wishlist"] }),
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => wishlistApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["wishlist"] }),
  });

  const toggle = useCallback((id: number) => {
    if (!user) {
      alert("Please login to use the wishlist!");
      return;
    }
    if (ids.includes(id)) {
      removeMutation.mutate(id);
    } else {
      addMutation.mutate(id);
    }
  }, [user, ids, addMutation, removeMutation]);

  const has = useCallback((id: number) => ids.includes(id), [ids]);
  
  return { ids, has, toggle };
}
