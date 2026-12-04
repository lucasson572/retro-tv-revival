CREATE TABLE IF NOT EXISTS public.sugestoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo text NOT NULL CHECK (tipo IN ('site', 'programa')),
  categoria text CHECK (categoria IN ('Cartoon', 'Adult Swim', 'Nick')),
  mensagem text NOT NULL CHECK (length(mensagem) BETWEEN 5 AND 2000),
  email text CHECK (email IS NULL OR email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  criado_em timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.sugestoes TO anon, authenticated;
GRANT ALL ON public.sugestoes TO service_role;

ALTER TABLE public.sugestoes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anon_can_insert_sugestoes"
ON public.sugestoes FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE INDEX IF NOT EXISTS sugestoes_email_criado_idx ON public.sugestoes (email, criado_em DESC);

CREATE OR REPLACE FUNCTION public.enviar_sugestao(p_tipo text, p_categoria text, p_mensagem text, p_email text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  novo_id uuid;
BEGIN
  IF p_tipo NOT IN ('site', 'programa') THEN
    RAISE EXCEPTION 'tipo inválido';
  END IF;
  IF p_mensagem IS NULL OR length(p_mensagem) < 5 OR length(p_mensagem) > 2000 THEN
    RAISE EXCEPTION 'mensagem inválida';
  END IF;
  IF p_email IS NOT NULL AND p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'email inválido';
  END IF;
  IF p_tipo = 'programa' AND p_categoria NOT IN ('Cartoon', 'Adult Swim', 'Nick') THEN
    RAISE EXCEPTION 'categoria inválida';
  END IF;
  IF p_tipo = 'site' THEN
    p_categoria := NULL;
  END IF;
  IF p_email IS NOT NULL AND EXISTS (
    SELECT 1 FROM sugestoes
    WHERE email = p_email AND criado_em > now() - interval '60 seconds'
  ) THEN
    RAISE EXCEPTION 'Espere um minuto antes de enviar outra sugestão';
  END IF;
  INSERT INTO sugestoes (tipo, categoria, mensagem, email)
  VALUES (p_tipo, p_categoria, p_mensagem, p_email)
  RETURNING id INTO novo_id;
  RETURN novo_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.enviar_sugestao(text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.enviar_sugestao(text, text, text, text) TO anon, authenticated;