GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO service_role;
CREATE INDEX IF NOT EXISTS city_food_notifications_order_id_idx ON public.city_food_notifications(order_id);
UPDATE public.city_food_delivery_areas
SET name_ar='مدينة بسماية', name_en='Basmaya City', city_section='مدينة بسماية', updated_at=now()
WHERE name_ar='منطقة تجربة بسماية';
