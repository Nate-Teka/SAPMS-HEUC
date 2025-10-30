import { Card, CardHeader, CardContent, CardTitle} from "./ui/card";

export function TotalUsers(){
      return (
        <Card>
            <CardHeader>
               <CardTitle>Total Users</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl text-center font-bold text-primary">
                1248
            </CardContent>
        </Card>
      )
}