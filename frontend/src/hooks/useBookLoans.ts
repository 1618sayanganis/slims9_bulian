import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface BookLoan {
  id: string;
  member_id: string;
  book_id: string;
  borrowed_at: string;
  due_date: string;
  returned_at: string | null;
  status: "borrowed" | "returned" | "overdue";
  created_at: string;
  updated_at: string;
  book?: {
    id: string;
    title: string;
    author: string;
    cover_url: string | null;
  };
  member?: {
    id: string;
    full_name: string;
    member_id: string;
  };
}

export const useBookLoans = (memberId?: string) => {
  return useQuery({
    queryKey: ["book-loans", memberId],
    queryFn: async () => {
      let query = supabase
        .from("book_loans")
        .select(`
          *,
          book:books(id, title, author, cover_url),
          member:members(id, full_name, member_id)
        `)
        .order("borrowed_at", { ascending: false });

      if (memberId) {
        query = query.eq("member_id", memberId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as BookLoan[];
    },
  });
};

export const useCreateLoan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      memberId,
      bookId,
      dueDate,
    }: {
      memberId: string;
      bookId: string;
      dueDate?: string;
    }) => {
      const { data, error } = await supabase
        .from("book_loans")
        .insert({
          member_id: memberId,
          book_id: bookId,
          due_date: dueDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      // Add points for borrowing
      await supabase.rpc("add_points", {
        _member_id: memberId,
        _points: 5,
        _type: "borrow",
        _description: "Meminjam buku",
        _reference_id: data.id,
      });

      return data;
    },
    onSuccess: (_, variables) => {
      toast.success("Peminjaman buku berhasil dicatat! +5 poin");
      queryClient.invalidateQueries({ queryKey: ["book-loans"] });
      queryClient.invalidateQueries({ queryKey: ["member-points", variables.memberId] });
    },
    onError: (error: Error) => {
      toast.error(`Gagal mencatat peminjaman: ${error.message}`);
    },
  });
};

export const useReturnLoan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ loanId, memberId }: { loanId: string; memberId: string }) => {
      // Get loan details
      const { data: loan, error: loanError } = await supabase
        .from("book_loans")
        .select("*")
        .eq("id", loanId)
        .single();

      if (loanError) throw loanError;

      const now = new Date();
      const dueDate = new Date(loan.due_date);
      const isOnTime = now <= dueDate;

      // Update loan
      const { error: updateError } = await supabase
        .from("book_loans")
        .update({
          returned_at: now.toISOString(),
          status: "returned",
        })
        .eq("id", loanId);

      if (updateError) throw updateError;

      // Add bonus points if returned on time
      if (isOnTime) {
        await supabase.rpc("add_points", {
          _member_id: memberId,
          _points: 10,
          _type: "return_ontime",
          _description: "Bonus pengembalian tepat waktu",
          _reference_id: loanId,
        });
      }

      // Check and award badges
      await supabase.rpc("check_and_award_badges", {
        _member_id: memberId,
      });

      return { isOnTime };
    },
    onSuccess: (result, variables) => {
      if (result.isOnTime) {
        toast.success("Buku berhasil dikembalikan! +10 poin bonus tepat waktu! 🎉");
      } else {
        toast.success("Buku berhasil dikembalikan!");
      }
      queryClient.invalidateQueries({ queryKey: ["book-loans"] });
      queryClient.invalidateQueries({ queryKey: ["member-points", variables.memberId] });
      queryClient.invalidateQueries({ queryKey: ["member-badges", variables.memberId] });
    },
    onError: (error: Error) => {
      toast.error(`Gagal mengembalikan buku: ${error.message}`);
    },
  });
};
