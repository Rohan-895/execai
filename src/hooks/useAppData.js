import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

/**
 * Central data hook — fetches projects, leads, and settings from Supabase.
 * Every page uses this instead of hardcoded sampleData.
 */
export function useAppData() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [leads, setLeads] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  /* Fetch functions */
  const fetchProjects = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: true });
    if (!error && data) setProjects(data);
    return data || [];
  }, [user]);

  const fetchLeads = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .order('score', { ascending: false });
    if (!error && data) setLeads(data);
    return data || [];
  }, [user]);

  const fetchSettings = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('settings')
      .select('*')
      .eq('id', user.id)
      .single();
    if (data) {
      setSettings(data);
      applySettings(data);
    }
    return data;
  }, [user]);

  /* Apply visual settings */
  const applySettings = (s) => {
    if (!s) return;
    document.documentElement.style.setProperty('--accent', s.accent_color || '#6366F1');
    document.body.setAttribute('data-theme', s.theme || 'dark');
  };

  /* Initial fetch */
  useEffect(() => {
    if (!user) { setLoading(false); return; }
    const init = async () => {
      setLoading(true);
      await Promise.all([fetchProjects(), fetchLeads(), fetchSettings()]);
      setLoading(false);
    };
    init();
  }, [user, fetchProjects, fetchLeads, fetchSettings]);

  /* Real-time subscriptions */
  useEffect(() => {
    if (!user) return;

    const projectChannel = supabase
      .channel('app-projects')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'projects' },
        () => fetchProjects()
      )
      .subscribe();

    const leadChannel = supabase
      .channel('app-leads')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'leads' },
        () => fetchLeads()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(projectChannel);
      supabase.removeChannel(leadChannel);
    };
  }, [user, fetchProjects, fetchLeads]);

  return {
    projects, leads, settings, loading,
    setProjects, setLeads,
    fetchProjects, fetchLeads, fetchSettings,
  };
}
