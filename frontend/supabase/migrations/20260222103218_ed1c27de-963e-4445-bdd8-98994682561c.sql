
-- Allow authenticated users to upload files to volunteers/ folder in images bucket
CREATE POLICY "Authenticated users can upload volunteer CVs"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'images' AND (storage.foldername(name))[1] = 'volunteers');
