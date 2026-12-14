-- Run once in Supabase SQL Editor for authenticated staff portal access.
-- Keeps public guest order submission, but removes public order reading/updating.

DROP POLICY IF EXISTS "Staff portals can read orders" ON public.orders_and_reservations;
DROP POLICY IF EXISTS "Staff portals can update orders" ON public.orders_and_reservations;

DROP POLICY IF EXISTS "Authenticated staff can read orders" ON public.orders_and_reservations;
CREATE POLICY "Authenticated staff can read orders"
ON public.orders_and_reservations
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.staff_profiles sp
    WHERE sp.user_id = auth.uid()
      AND sp.role IN ('admin', 'chef', 'delivery')
  )
);

DROP POLICY IF EXISTS "Authenticated staff can update orders" ON public.orders_and_reservations;
CREATE POLICY "Authenticated staff can update orders"
ON public.orders_and_reservations
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.staff_profiles sp
    WHERE sp.user_id = auth.uid()
      AND sp.role IN ('admin', 'chef', 'delivery')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.staff_profiles sp
    WHERE sp.user_id = auth.uid()
      AND sp.role IN ('admin', 'chef', 'delivery')
  )
);
