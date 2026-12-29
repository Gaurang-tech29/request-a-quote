import type { NextFunction, Request, Response } from 'express';
import { createRequest, listRequests } from '../services/request.service';
import { parseCreateRequest, parseListRequestsQuery } from '../validators/request.validator';

export const handleCreateRequest = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validatedInput = parseCreateRequest(req.body);
    const createdRequest = await createRequest(validatedInput);

    res.status(201).json({
      success: true,
      data: createdRequest,
    });
  } catch (error) {
    next(error);
  }
};

export const handleListRequests = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { category } = parseListRequestsQuery(req.query);
    const requests = await listRequests(category);

    res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};
