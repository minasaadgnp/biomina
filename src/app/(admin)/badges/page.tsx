'use client';

import React from 'react';
import Image from 'next/image';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const badges = [
  {
    id: 1,
    name: 'Genetics Genius',
    description: 'Perfect score on the Advanced Genetics quiz.',
    image: 'https://placehold.co/128x128/e6730d/FFFFFF.png',
    dataAiHint: 'golden medal',
  },
  {
    id: 2,
    name: 'Cell Explorer',
    description: 'Mastered the Cell Biology fundamentals.',
    image: 'https://placehold.co/128x128/bdac38/FFFFFF.png',
    dataAiHint: 'silver medal',
  },
  {
    id: 3,
    name: 'Ecology Expert',
    description: 'Aced the final exam on Ecosystems.',
    image: 'https://placehold.co/128x128/403d32/FFFFFF.png',
    dataAiHint: 'bronze medal',
  },
  {
    id: 4,
    name: 'Perfect Streak',
    description: 'Achieved 3 perfect scores in a row.',
    image: 'https://placehold.co/128x128/8a9a5b/FFFFFF.png',
    dataAiHint: 'trophy icon',
  },
];

export default function BadgesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Badge Management</h1>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Badge
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-headline">Add New Badge</DialogTitle>
              <DialogDescription>
                Create a new badge to award students for their achievements.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input id="name" placeholder="e.g., Genetics Genius" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="description" className="text-right">
                  Description
                </Label>
                <Textarea id="description" placeholder="Describe the achievement" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="picture" className="text-right">
                  Image
                </Label>
                <Input id="picture" type="file" className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="quiz" className="text-right">
                  Link to Quiz
                </Label>
                <Select>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a quiz (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="genetics-quiz">Advanced Genetics</SelectItem>
                    <SelectItem value="cell-biology">Cell Biology</SelectItem>
                    <SelectItem value="ecology">Ecosystems</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Save Badge</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {badges.map((badge) => (
          <Card key={badge.id} className="flex flex-col items-center justify-center text-center">
            <CardHeader>
                <div className="mx-auto rounded-full bg-accent/20 p-4">
                    <Image
                        src={badge.image}
                        alt={badge.name}
                        width={80}
                        height={80}
                        className="rounded-full"
                        data-ai-hint={badge.dataAiHint}
                    />
                </div>
            </CardHeader>
            <CardContent className="flex-grow">
              <CardTitle className="font-headline text-lg">{badge.name}</CardTitle>
              <CardDescription className="mt-2">{badge.description}</CardDescription>
            </CardContent>
            <CardFooter>
              <Button variant="outline" size="sm">
                Edit
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
