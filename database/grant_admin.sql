-- Run this in your Supabase SQL Editor
-- Go to: https://supabase.com/dashboard/project/phekjsphmxcklqljqttt/sql/new

-- Step 1: Check which profiles exist (find your email)
SELECT id, email, role FROM public.profiles;

-- Step 2: Set your account as admin (replace the email with yours)
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'your-email@kiit.ac.in';

-- If your profile row doesn't exist yet (first login needed first), 
-- insert it manually:
-- INSERT INTO public.profiles (id, email, role, full_name)
-- SELECT id, email, 'admin', raw_user_meta_data->>'full_name'
-- FROM auth.users
-- WHERE email = 'your-email@kiit.ac.in'
-- ON CONFLICT (id) DO UPDATE SET role = 'admin';
