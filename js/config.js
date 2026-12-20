/*
 * SITE CONFIG
 * Supabase connection. Both values are meant to be public (they're in every
 * visitor's browser anyway); security comes from the database rules in
 * supabase/schema.sql. Never put the "service_role" / secret key here.
 */
window.FUT = window.FUT || {};

FUT.config = {
  supabaseUrl: "https://eyqtldilwhxipvcsznbr.supabase.co",
  supabaseKey: "sb_publishable_FaUtk3AY4gjHVsSSQjTOaQ_8TnD3wOZ",
  // Lets people play without an account (saved only in their browser)
  allowGuest: true
};
