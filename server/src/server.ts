import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// 1. CRIAR
app.post('/flashcards', async (req, res) => {
  const { question, answer, category } = req.body;

  if (!question || !answer || !category) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios.' });
  }

  const allowedCategories = ['JavaScript', 'React', 'Tailwind CSS'];
  if (!allowedCategories.includes(category)) {
    return res.status(400).json({ error: 'Categoria inválida.' });
  }

  const flashcard = await prisma.flashcard.create({
    data: { question, answer, category },
  });
  return res.status(201).json(flashcard);
});

// 2. LISTAR
app.get('/flashcards', async (req, res) => {
  const flashcards = await prisma.flashcard.findMany({
    orderBy: { created_at: 'desc' }
  });
  return res.json(flashcards);
});

// 3. EDITAR
app.put('/flashcards/:id', async (req, res) => {
  const { id } = req.params;
  const { question, answer, category } = req.body;

  const updated = await prisma.flashcard.update({
    where: { id },
    data: { question, answer, category },
  });
  return res.json(updated);
});

// 4. DELETAR
app.delete('/flashcards/:id', async (req, res) => {
  const { id } = req.params;
  await prisma.flashcard.delete({ where: { id } });
  return res.status(204).send();
});

const PORT = 3333;
app.listen(PORT, () => console.log(`🚀 Servidor rodando na porta ${PORT}`));