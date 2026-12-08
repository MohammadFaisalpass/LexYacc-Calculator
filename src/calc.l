
%{
#include "calc.tab.h"
#include <stdlib.h>
#include <stdio.h>
extern int lexical_error;
%}

%option noyywrap

%%

[0-9]+(\.[0-9]+)? {
    yylval = atof(yytext);
    return NUMBER;
}

[ \t]+ ;
\n return '\n';

[-+*/()] {
    return yytext[0];
}

. {
    lexical_error = 1;
    fprintf(stderr, "Lexical Error: Invalid character '%s'\n", yytext);
    return INVALID;
}
%%
