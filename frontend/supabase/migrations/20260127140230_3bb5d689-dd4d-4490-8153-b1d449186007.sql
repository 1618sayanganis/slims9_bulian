-- Drop the problematic SELECT policy that references auth.users
DROP POLICY IF EXISTS "Members can view their own data" ON public.members;

-- Create a simpler policy that doesn't reference auth.users directly
-- Admins can view all members, regular users can view their own data by user_id
CREATE POLICY "Members can view their own data" 
ON public.members 
FOR SELECT 
USING (
  user_id = auth.uid() 
  OR is_admin()
);