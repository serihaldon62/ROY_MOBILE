-- Add DELETE policy for user_settings table to complete RLS protection
CREATE POLICY "Users can delete own settings"
ON public.user_settings
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);