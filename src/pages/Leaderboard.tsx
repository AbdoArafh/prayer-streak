import React from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

const Leaderboard: React.FC = () => {
  const { data: rankings = [], isLoading } = useQuery({
    queryKey: ["leaderboard"],
    queryFn: api.leaderboard,
  });

  return (
    <div className="container mx-auto p-4 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Public Leaderboard</h1>
        <Button asChild variant="outline">
          <a href="/">Back to Dashboard</a>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top 10 Users by Days Prayed</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">Rank</TableHead>
                <TableHead>User</TableHead>
                <TableHead className="text-right">Days Prayed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={3} className="text-center">Loading...</TableCell></TableRow>
              ) : rankings.map((row: any, i: number) => (
                <TableRow key={row.email}>
                  <TableCell className="font-medium">#{i + 1}</TableCell>
                  <TableCell>{row.email}</TableCell>
                  <TableCell className="text-right">{row.score}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Leaderboard;
