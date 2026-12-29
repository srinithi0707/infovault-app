import { Request, Response } from 'express';
import { getAccountHistory } from '../services/history.service';

export async function getAccountHistoryController(req: Request, res: Response) {
  const history = await getAccountHistory(req.authUser!.id);
  res.status(200).json({ history });
}
