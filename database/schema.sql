-- KMate 2.0 Supabase Database Schema

-- 1. Custom Types
CREATE TYPE user_role AS ENUM ('student', 'admin');
CREATE TYPE notice_category AS ENUM ('Academic', 'Placement', 'Examination', 'Events', 'General');
CREATE TYPE post_category AS ENUM ('Interview Experience', 'Placement Journey', 'Internship', 'Coding', 'Academics', 'General Discussion');

-- 2. Tables

-- User Profiles (extends auth.users)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    role user_role DEFAULT 'student'::user_role,
    roll_number TEXT,
    branch TEXT,
    semester INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Timetables
CREATE TABLE public.timetables (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    semester INTEGER NOT NULL,
    title TEXT NOT NULL,
    file_url TEXT NOT NULL,
    published BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Notices
CREATE TABLE public.notices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category notice_category NOT NULL,
    is_pinned BOOLEAN DEFAULT false,
    author_id UUID REFERENCES public.profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Companies (Placement Hub)
CREATE TABLE public.companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    logo_url TEXT,
    package TEXT,
    role TEXT,
    eligibility TEXT,
    campus_visit_year INTEGER,
    selection_process TEXT,
    difficulty_level TEXT,
    hiring_status TEXT DEFAULT 'Upcoming',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Company Question Bank
CREATE TABLE public.company_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE,
    question_type TEXT NOT NULL, -- Coding, Aptitude, Core, HR
    topic TEXT,
    difficulty TEXT,
    question_text TEXT NOT NULL,
    solution_link TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- DSA Topics & Notes
CREATE TABLE public.dsa_topics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE public.dsa_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    topic_id UUID REFERENCES public.dsa_topics(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT NOT NULL, -- Markdown/Rich Text
    difficulty TEXT,
    estimated_time INTEGER, -- in minutes
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Community Posts
CREATE TABLE public.community_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category post_category NOT NULL,
    company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL, -- Optional linking to a company
    views INTEGER DEFAULT 0,
    is_approved BOOLEAN DEFAULT true, -- For moderation
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Post Comments
CREATE TABLE public.post_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID REFERENCES public.community_posts(id) ON DELETE CASCADE,
    author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Likes
CREATE TABLE public.likes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    post_id UUID REFERENCES public.community_posts(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, post_id)
);

-- Bookmarks
CREATE TABLE public.bookmarks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    item_type TEXT NOT NULL, -- 'note', 'company', 'post', 'notice'
    item_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, item_type, item_id)
);

-- 3. Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dsa_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dsa_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles: Users can read all, update own
CREATE POLICY "Public profiles are viewable by everyone." ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile." ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile." ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Timetables, Notices, Companies, Questions, DSA: Readable by all, Writable by Admins
CREATE POLICY "Readable by all" ON public.timetables FOR SELECT USING (true);
CREATE POLICY "Writable by admins" ON public.timetables FOR ALL USING (public.is_admin());

CREATE POLICY "Readable by all" ON public.notices FOR SELECT USING (true);
CREATE POLICY "Writable by admins" ON public.notices FOR ALL USING (public.is_admin());

CREATE POLICY "Readable by all" ON public.companies FOR SELECT USING (true);
CREATE POLICY "Writable by admins" ON public.companies FOR ALL USING (public.is_admin());

CREATE POLICY "Readable by all" ON public.company_questions FOR SELECT USING (true);
CREATE POLICY "Writable by admins" ON public.company_questions FOR ALL USING (public.is_admin());

CREATE POLICY "Readable by all" ON public.dsa_topics FOR SELECT USING (true);
CREATE POLICY "Writable by admins" ON public.dsa_topics FOR ALL USING (public.is_admin());

CREATE POLICY "Readable by all" ON public.dsa_notes FOR SELECT USING (true);
CREATE POLICY "Writable by admins" ON public.dsa_notes FOR ALL USING (public.is_admin());

-- Community Posts: Readable by all, Insert by authenticated, Update/Delete by author or admin
CREATE POLICY "Readable by all" ON public.community_posts FOR SELECT USING (true);
CREATE POLICY "Insert by authenticated" ON public.community_posts FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Update by author or admin" ON public.community_posts FOR UPDATE USING (auth.uid() = author_id OR public.is_admin());
CREATE POLICY "Delete by author or admin" ON public.community_posts FOR DELETE USING (auth.uid() = author_id OR public.is_admin());

-- Comments: Similar to posts
CREATE POLICY "Readable by all" ON public.post_comments FOR SELECT USING (true);
CREATE POLICY "Insert by authenticated" ON public.post_comments FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Update by author or admin" ON public.post_comments FOR UPDATE USING (auth.uid() = author_id OR public.is_admin());
CREATE POLICY "Delete by author or admin" ON public.post_comments FOR DELETE USING (auth.uid() = author_id OR public.is_admin());

-- Likes: Readable by all, Managed by user
CREATE POLICY "Readable by all" ON public.likes FOR SELECT USING (true);
CREATE POLICY "Managed by owner" ON public.likes FOR ALL USING (auth.uid() = user_id);

-- Bookmarks: Private to user
CREATE POLICY "Private to owner" ON public.bookmarks FOR ALL USING (auth.uid() = user_id);

-- 4. Triggers
-- Trigger to automatically create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists, then create
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
